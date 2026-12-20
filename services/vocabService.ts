// Erkennt Alltagsgegenstände samt ihrer echten Position im Foto für das
// Vokabel-Lernspiel. Nutzt die native Objekterkennung (siehe
// modules/image-classifier, detectObjects), die auf iOS über Apples
// Salienz-Erkennung und auf Android über ML Kits Objekterkennung einzelne
// Gegenstände samt Begrenzung findet und jeden Bildausschnitt einzeln
// klassifiziert - dadurch sitzt der Marker tatsächlich auf dem erkannten
// Gegenstand, nicht nur irgendwo im Foto.
import { detectObjects } from '../modules/image-classifier/src';
import { matchVocabEntry } from './vocabDictionary';
import { DetectedVocabItem } from '../types/vocab';

// Die Klassifikation eines kleinen zugeschnittenen Bildausschnitts ist
// naturgemäß unsicherer als die des ganzen Fotos - etwas großzügigerer
// Schwellenwert als beim Belege-Filter, aber immer noch streng genug, um
// offensichtliche Fehltreffer auszusortieren.
const MIN_CONFIDENCE = 0.3;
// Mehr Marker würden auf einem normalen Foto schnell unübersichtlich - die
// native Seite liefert ohnehin höchstens so viele Rohtreffer (siehe dort).
const MAX_MARKERS_PER_PHOTO = 6;

export async function detectVocabInPhoto(localUri: string): Promise<DetectedVocabItem[]> {
  let objects: Awaited<ReturnType<typeof detectObjects>> = [];
  try {
    objects = await detectObjects(localUri);
  } catch (error) {
    console.error('Objekterkennung für Vokabel-Spiel fehlgeschlagen:', error);
    return [];
  }

  const seenKeys = new Set<string>();
  const items: DetectedVocabItem[] = [];

  for (const object of objects) {
    if (object.confidence < MIN_CONFIDENCE) continue;
    const entry = matchVocabEntry(object.identifier);
    if (!entry || seenKeys.has(entry.key)) continue;
    seenKeys.add(entry.key);
    items.push({ entry, x: object.x, y: object.y, width: object.width, height: object.height });
    if (items.length >= MAX_MARKERS_PER_PHOTO) break;
  }

  return items;
}
