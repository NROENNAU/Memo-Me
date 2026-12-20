// Erkennt Vokabeln in einem Foto für das Vokabel-Lernspiel und bestimmt, wo
// ihre Marker sitzen. Die native Erkennung (siehe modules/image-classifier,
// detectObjects) liefert zuerst echte Objekttreffer mit Begrenzung, danach
// Flächen aus der Segmentierung (Himmel, Meer, Baum, ...) mit einem Punkt
// garantiert auf der Fläche, zuletzt Szenen-Labels ohne Position. Treffer
// ohne Position werden unter dem Foto statt darauf angeboten.
import { detectObjects } from '../modules/image-classifier/src';
import { matchVocabEntry } from './vocabDictionary';
import { DetectedVocabItem, PlacedVocabItem, VocabRegion } from '../types/vocab';

// Das Objekterkennungsmodell (EfficientDet-Lite2) liefert unterhalb dieser
// Schwelle zu oft Fehltreffer. Flächen und Szenen-Labels filtert bereits die
// native Seite, hier daher keine zweite, rohe Schwelle.
const MIN_OBJECT_CONFIDENCE = 0.5;
// Mehr Marker würden ein normales Foto schnell unübersichtlich machen.
const MAX_MARKERS_PER_PHOTO = 6;
const MAX_CHIPS_PER_PHOTO = 6;

// shownThisRound: Vokabeln, die in dieser Runde schon auf einem früheren Foto
// vorkamen - sie rücken nach hinten, damit bei begrenzten Plätzen neue Wörter
// zum Zug kommen statt auf jedem Foto wieder "Person".
export async function detectVocabInPhoto(
  localUri: string,
  shownThisRound: ReadonlySet<string> = new Set()
): Promise<DetectedVocabItem[]> {
  let objects: Awaited<ReturnType<typeof detectObjects>> = [];
  try {
    objects = await detectObjects(localUri);
  } catch (error) {
    console.error('Objekterkennung für Vokabel-Spiel fehlgeschlagen:', error);
    return [];
  }

  const matches = objects.flatMap((object) => {
    if (object.source === 'object' && object.confidence < MIN_OBJECT_CONFIDENCE) return [];
    const entry = matchVocabEntry(object.identifier);
    return entry ? [{ object, entry }] : [];
  });
  // Array.prototype.sort ist stabil: innerhalb beider Gruppen bleibt die
  // native Reihenfolge (Objekte vor Szenen, jeweils nach Konfidenz) erhalten.
  matches.sort(
    (a, b) => Number(shownThisRound.has(a.entry.key)) - Number(shownThisRound.has(b.entry.key))
  );

  const seenKeys = new Set<string>();
  const positioned: DetectedVocabItem[] = [];
  const unpositioned: DetectedVocabItem[] = [];

  for (const { object, entry } of matches) {
    if (seenKeys.has(entry.key)) continue;

    // Szenen-Labels ("scene") haben nie eine verlässliche Position - ältere
    // App-Versionen schätzten sie über Bildfenster, das lag zu oft daneben
    // (z. B. "Meer" auf dem Land). Solche Wörter erscheinen unter dem Foto.
    // Flächen aus der Segmentierung ohne Position (zu schmal für einen
    // Marker) ebenso.
    const hasReliablePosition =
      object.source !== 'scene' && object.width > 0 && object.height > 0;
    if (hasReliablePosition) {
      if (positioned.length >= MAX_MARKERS_PER_PHOTO) continue;
      positioned.push({
        entry,
        region: {
          x: object.x,
          y: object.y,
          width: object.width,
          height: object.height,
          isAnchor: object.source === 'segmentation',
        },
      });
    } else {
      if (unpositioned.length >= MAX_CHIPS_PER_PHOTO) continue;
      unpositioned.push({ entry, region: null });
    }
    seenKeys.add(entry.key);
  }

  return [...positioned, ...unpositioned];
}

// Mindestabstand zwischen zwei Markern, gemessen in Fotobreiten - etwas mehr
// als ein Marker-Durchmesser auf einem normalen Handydisplay.
const MIN_MARKER_DISTANCE = 0.14;
// Hält Marker vollständig innerhalb des Fotos statt halb abgeschnitten am Rand.
const EDGE_MARGIN = 0.06;

// Flächen, auf denen typischerweise andere Dinge stehen oder liegen: Der
// Mittelpunkt ihrer (oft riesigen) Begrenzung landet meist auf genau diesen
// Dingen (z. B. "Tisch" mitten im Blumenstrauß) statt auf der Fläche selbst.
// Ihr Marker sitzt daher im unteren Teil der Begrenzung.
const SURFACE_KEYS = new Set(['table', 'bed', 'couch', 'bench']);

// Kandidatenpunkte relativ zum Bereich (-0.5 .. 0.5 = Rand), bevorzugte zuerst.
const DEFAULT_OFFSETS: [number, number][] = [
  [0, 0],
  [0, 0.2],
  [0, -0.2],
  [-0.2, 0],
  [0.2, 0],
  [-0.2, 0.2],
  [0.2, 0.2],
  [-0.2, -0.2],
  [0.2, -0.2],
  [0, 0.35],
  [0, -0.35],
  [-0.35, 0],
  [0.35, 0],
];
const SURFACE_OFFSETS: [number, number][] = [
  [0, 0.3],
  [-0.25, 0.3],
  [0.25, 0.3],
  [0, 0.4],
  [0, 0.15],
  ...DEFAULT_OFFSETS,
];

interface Point {
  x: number;
  y: number;
}

function clamp(value: number): number {
  return Math.min(1 - EDGE_MARGIN, Math.max(EDGE_MARGIN, value));
}

function regionArea(region: VocabRegion): number {
  return region.width * region.height;
}

function isInside(point: Point, region: VocabRegion): boolean {
  return (
    Math.abs(point.x - region.x) <= region.width / 2 && Math.abs(point.y - region.y) <= region.height / 2
  );
}

// Legt für jede Vokabel mit Bereich einen Marker-Punkt fest, sodass Marker
// sich nicht überdecken und ein großer Bereich (z. B. Tisch) nicht auf einem
// darin liegenden kleineren Ding (z. B. Vase) markiert wird. aspectRatio =
// Breite / Höhe des angezeigten Fotos, für echte Abstände auf dem Display.
export function placeVocabMarkers(items: DetectedVocabItem[], aspectRatio: number): PlacedVocabItem[] {
  const placed: Point[] = [];
  const regions = items.flatMap((item) => (item.region ? [item.region] : []));

  function distance(a: Point, b: Point): number {
    return Math.hypot(a.x - b.x, (a.y - b.y) / aspectRatio);
  }

  function isFree(point: Point): boolean {
    return placed.every((other) => distance(point, other) >= MIN_MARKER_DISTANCE);
  }

  function isOnSmallerRegion(point: Point, ownRegion: VocabRegion): boolean {
    return regions.some(
      (other) => other !== ownRegion && regionArea(other) < regionArea(ownRegion) && isInside(point, other)
    );
  }

  return items.map((item) => {
    const region = item.region;
    if (!region) return { entry: item.entry, marker: null };

    // Ein Punkt aus der Segmentierung liegt schon auf der Fläche selbst (auch
    // beim Tisch auf der Tischplatte, nicht auf der Vase darauf).
    const offsets =
      SURFACE_KEYS.has(item.entry.key) && !region.isAnchor ? SURFACE_OFFSETS : DEFAULT_OFFSETS;
    const candidates = offsets.map(([dx, dy]) => ({
      x: clamp(region.x + dx * region.width),
      y: clamp(region.y + dy * region.height),
    }));

    // Lieber einen freien Punkt auf einem kleineren Ding als gar keinen Marker.
    const marker =
      candidates.find((point) => isFree(point) && !isOnSmallerRegion(point, region)) ??
      candidates.find(isFree) ??
      null;

    if (marker) placed.push(marker);
    return { entry: item.entry, marker };
  });
}
