// Festes, mit der App ausgeliefertes Vokabel-Wörterbuch für das
// Vokabel-Lernspiel: keine Übersetzungs-API, keine laufenden Kosten, keine
// Internetverbindung nötig.
//
// Die Einträge liegen thematisch sortiert unter services/vocab/. Jeder
// Eintrag hat mehrere Beispielsätze pro Sprache; die Vokabel-Karte zeigt
// einen zufälligen davon und lässt durchschalten.
//
// Die Aliase decken drei Quellen ab (siehe modules/image-classifier,
// detectObjects):
// - die 80 COCO-Klassen der Objekterkennung (Apples YOLOv3Tiny auf iOS,
//   TensorFlows COCO-SSD auf Android - teils unterschiedlich geschrieben,
//   z. B. "aeroplane" vs. "airplane", deshalb stehen beide als Alias),
// - die Labels von Apples Bildklassifikation (klein geschrieben mit
//   Unterstrich, z. B. "palm_tree"),
// - die Labels von ML Kits Bildklassifikation (z. B. "Palm tree").
import { VocabCategory, VocabEntry } from '../types/vocab';
import { ACTIVITY_VOCAB } from './vocab/activities';
import { ANIMAL_VOCAB } from './vocab/animals';
import { FOOD_VOCAB } from './vocab/food';
import { HOME_VOCAB } from './vocab/home';
import { NATURE_VOCAB } from './vocab/nature';
import { PEOPLE_VOCAB } from './vocab/people';
import { PLACE_VOCAB } from './vocab/places';
import { TRANSPORT_VOCAB } from './vocab/transport';

function withCategory(entries: VocabEntry[], category: VocabCategory): VocabEntry[] {
  return entries.map((entry) => ({ ...entry, category }));
}

export const VOCAB_ENTRIES: VocabEntry[] = [
  ...withCategory(PEOPLE_VOCAB, 'people'),
  ...withCategory(ANIMAL_VOCAB, 'animals'),
  ...withCategory(NATURE_VOCAB, 'nature'),
  ...withCategory(PLACE_VOCAB, 'places'),
  ...withCategory(HOME_VOCAB, 'home'),
  ...withCategory(FOOD_VOCAB, 'food'),
  ...withCategory(ACTIVITY_VOCAB, 'activities'),
  ...withCategory(TRANSPORT_VOCAB, 'transport'),
];

const ENTRIES_BY_KEY = new Map(VOCAB_ENTRIES.map((entry) => [entry.key, entry]));

export function getVocabEntry(key: string): VocabEntry | undefined {
  return ENTRIES_BY_KEY.get(key);
}

// Kleinbuchstaben, Unterstriche/Bindestriche als Leerzeichen, doppelte
// Leerzeichen zusammengefasst - so passt Apples "palm_tree" zum Alias
// "palm tree" und ML Kits "T-shirt" zum Alias "t shirt".
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(/[^a-zа-яё]+/i)
    .filter(Boolean);
}

interface PreparedAlias {
  entry: VocabEntry;
  normalized: string;
  tokens: string[];
}

// Aliase einmalig vorbereiten statt bei jedem Label erneut zu zerlegen -
// bei mehreren hundert Einträgen und bis zu ~20 Labels pro Foto spürbar.
const PREPARED_ALIASES: PreparedAlias[] = VOCAB_ENTRIES.flatMap((entry) =>
  entry.aliases
    .map((alias) => ({ entry, normalized: normalize(alias), tokens: tokenize(alias) }))
    .filter((alias) => alias.tokens.length > 0),
);

// Ordnet ein rohes Bilderkennungs-Label (z. B. "golden_retriever" von Apple
// oder "Dog" von ML Kit/TensorFlow) einem Vokabel-Eintrag zu - oder gibt
// null zurück, wenn das Label zu keinem Eintrag passt.
// Einwortige Aliase greifen nur bei exakter Wort-Übereinstimmung, damit z. B.
// "cartoon" nicht als "car" erkannt wird; mehrteilige Aliase (z. B. "ice
// cream") dürfen als zusammenhängende Wortfolge vorkommen. Gewinner ist der
// LÄNGSTE passende Alias über alle Einträge hinweg - sonst würde "hot dog"
// schon über den kurzen Alias "dog" beim Hund landen, und "palm tree" beim
// allgemeinen Baum statt bei der Palme.
export function matchVocabEntry(rawIdentifier: string): VocabEntry | null {
  const tokens = tokenize(rawIdentifier);
  if (tokens.length === 0) return null;
  const paddedIdentifier = ` ${tokens.join(' ')} `;

  let bestMatch: VocabEntry | null = null;
  let bestAliasLength = -1;

  for (const alias of PREPARED_ALIASES) {
    const isMatch =
      alias.tokens.length === 1
        ? tokens.includes(alias.tokens[0])
        : paddedIdentifier.includes(` ${alias.tokens.join(' ')} `);

    if (isMatch && alias.normalized.length > bestAliasLength) {
      bestMatch = alias.entry;
      bestAliasLength = alias.normalized.length;
    }
  }

  return bestMatch;
}
