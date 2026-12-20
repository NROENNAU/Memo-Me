// Erkennt Vokabeln in einem Foto für das Vokabel-Lernspiel. Nutzt die native
// Objekterkennung (siehe modules/image-classifier, detectObjects), die zwei
// Arten von Rohtreffern liefert:
// - "thing"-Treffer vom echten, auf COCO trainierten Objekterkennungsmodell
//   (YOLOv3Tiny auf iOS, COCO-SSD MobileNet auf Android) mit einer
//   tatsächlichen Begrenzung - der Marker sitzt dadurch wirklich auf dem
//   erkannten Gegenstand.
// - "scene"-Treffer von der Gesamtbild-Klassifikation (Himmel, Meer, Wald, ...)
//   ohne jede Positionsangabe, da es für solche Szenenbestandteile keine
//   erfundene Position geben soll.
// Ob ein gematchter Eintrag "thing" oder "scene" ist, entscheidet allein der
// Eintrag selbst (VocabEntry.kind) im Wörterbuch - unabhängig davon, aus
// welchem der beiden nativen Durchläufe der Rohtreffer kam.
import { detectObjects } from '../modules/image-classifier/src';
import { matchVocabEntry } from './vocabDictionary';
import { DetectedVocabItem } from '../types/vocab';

// Die Klassifikation eines kleinen zugeschnittenen Bildausschnitts ist
// naturgemäß unsicherer als die des ganzen Fotos - etwas großzügigerer
// Schwellenwert als beim Belege-Filter, aber immer noch streng genug, um
// offensichtliche Fehltreffer auszusortieren.
const MIN_CONFIDENCE = 0.3;
// Mehr Marker würden auf einem normalen Foto schnell unübersichtlich - die
// native Seite liefert ohnehin höchstens so viele "thing"-Rohtreffer (siehe
// dort).
const MAX_THINGS_PER_PHOTO = 6;
// Szenen-Chips stehen unterhalb des Fotos in einer eigenen Reihe - auch hier
// reicht eine überschaubare Auswahl der wahrscheinlichsten Treffer.
const MAX_SCENES_PER_PHOTO = 6;

export async function detectVocabInPhoto(localUri: string): Promise<DetectedVocabItem[]> {
  let objects: Awaited<ReturnType<typeof detectObjects>> = [];
  try {
    objects = await detectObjects(localUri);
  } catch (error) {
    console.error('Objekterkennung für Vokabel-Spiel fehlgeschlagen:', error);
    return [];
  }

  const seenKeys = new Set<string>();
  const things: DetectedVocabItem[] = [];
  const scenes: DetectedVocabItem[] = [];

  for (const object of objects) {
    if (object.confidence < MIN_CONFIDENCE) continue;
    const entry = matchVocabEntry(object.identifier);
    if (!entry || seenKeys.has(entry.key)) continue;

    if (entry.kind === 'thing') {
      if (things.length >= MAX_THINGS_PER_PHOTO) continue;
      seenKeys.add(entry.key);
      things.push({ entry, kind: 'thing', x: object.x, y: object.y, width: object.width, height: object.height });
    } else {
      if (scenes.length >= MAX_SCENES_PER_PHOTO) continue;
      seenKeys.add(entry.key);
      scenes.push({ entry, kind: 'scene' });
    }

    if (things.length >= MAX_THINGS_PER_PHOTO && scenes.length >= MAX_SCENES_PER_PHOTO) break;
  }

  return [...things, ...scenes];
}
