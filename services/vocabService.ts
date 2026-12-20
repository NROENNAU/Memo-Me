// Erkennt Alltagsgegenstände in einem Foto für das Vokabel-Lernspiel - ohne
// neue native Komponente: nutzt dieselbe on-device Bildklassifikation (siehe
// modules/image-classifier), die schon für den Belege-Filter im Quiz läuft,
// inklusive ihres Caches (photoClassificationRepository), damit ein Foto
// nicht mehrfach klassifiziert werden muss. Da diese Klassifikation nur
// Labels fürs ganze Bild liefert (keine Begrenzungsrahmen um das einzelne
// Objekt), werden die antippbaren Marker an festen, pro Foto gemischten
// Positionen verteilt statt exakt auf dem erkannten Gegenstand zu sitzen.
import { ImageLabel } from '../modules/image-classifier/src';
import { matchVocabEntry } from './vocabDictionary';
import { shuffle } from './quizService';
import { DetectedVocabItem, VocabEntry } from '../types/vocab';

// Unterhalb dieser Konfidenz ist ein Label zu unsicher, um als Vokabel
// gezeigt zu werden (beide Frameworks liefern teils sehr schwache Treffer).
const MIN_CONFIDENCE = 0.15;
// Mehr Marker würden auf einem normalen Foto schnell unübersichtlich.
const MAX_MARKERS_PER_PHOTO = 4;

// Handliche, über das Foto verteilte Positionen (relative Koordinaten) -
// bewusst nicht exakt in den Ecken oder der Mitte, damit kein Marker am
// Bildrand abgeschnitten wirkt oder zwei Marker übereinanderliegen.
const MARKER_POSITIONS: { x: number; y: number }[] = [
  { x: 0.22, y: 0.28 },
  { x: 0.78, y: 0.24 },
  { x: 0.5, y: 0.5 },
  { x: 0.25, y: 0.74 },
];

// Baut aus den rohen Klassifikations-Labels eines Fotos die Liste der darin
// erkannten Vokabeln samt Marker-Position. Mehrere Labels, die auf denselben
// Vokabel-Eintrag zeigen (z. B. "dog" und "golden retriever"), ergeben nur
// einen Marker.
export function matchVocabItemsFromLabels(labels: ImageLabel[]): DetectedVocabItem[] {
  const seenKeys = new Set<string>();
  const entries: VocabEntry[] = [];

  for (const label of labels) {
    if (label.confidence < MIN_CONFIDENCE) continue;
    const entry = matchVocabEntry(label.identifier);
    if (!entry || seenKeys.has(entry.key)) continue;
    seenKeys.add(entry.key);
    entries.push(entry);
    if (entries.length >= MAX_MARKERS_PER_PHOTO) break;
  }

  const positions = shuffle(MARKER_POSITIONS).slice(0, entries.length);
  return entries.map((entry, index) => ({ entry, x: positions[index].x, y: positions[index].y }));
}
