// Sprachen, die die App unterstützt - dieselbe Liste dient sowohl für die
// Hauptsprache als auch für die Ziel-Lernsprache(n). Weitere Sprachen lassen
// sich später einfach ergänzen (siehe services/vocabDictionary.ts, dort
// braucht dann jeder Eintrag zusätzlich eine Übersetzung in der neuen Sprache).
export type LanguageCode = 'de' | 'en' | 'ru';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'de', label: 'Deutsch' },
  { code: 'en', label: 'Englisch' },
  { code: 'ru', label: 'Russisch' },
];

export function languageLabel(code: LanguageCode): string {
  return LANGUAGE_OPTIONS.find((option) => option.code === code)?.label ?? code;
}

// BCP-47-Sprachcode für die Sprachausgabe (expo-speech) - die OS-eigene
// Text-to-Speech-Engine erwartet ein konkretes Länder-Locale, nicht nur den
// zweistelligen Sprachcode.
const TTS_LOCALES: Record<LanguageCode, string> = {
  de: 'de-DE',
  en: 'en-US',
  ru: 'ru-RU',
};

export function ttsLocale(code: LanguageCode): string {
  return TTS_LOCALES[code];
}

// Wort + Beispielsätze, die das Wort im Kontext zeigen - in einer bestimmten
// Sprache. Die Beispielsätze sind über alle Sprachen eines Eintrags parallel:
// examples[i] ist in jeder Sprache derselbe Satz.
export interface VocabTranslation {
  word: string;
  examples: string[];
}

// Ein Vokabel-Eintrag: dieselbe Sache, benannt in jeder unterstützten
// Sprache - plus die Stichwörter, über die ein von der Bilderkennung
// geliefertes Roh-Label (Apple Vision auf iOS, ML Kit/TensorFlow Lite auf
// Android - beide mit eigener, unterschiedlicher Begriffsliste) diesem
// Eintrag zugeordnet wird.
export interface VocabEntry {
  key: string;
  aliases: string[];
  translations: Record<LanguageCode, VocabTranslation>;
  // Themenbereich (aus der Datei unter services/vocab/, in der er steht).
  category?: VocabCategory;
}

export type VocabCategory =
  | 'people'
  | 'animals'
  | 'nature'
  | 'places'
  | 'home'
  | 'food'
  | 'activities'
  | 'transport';

// Themenrunden: nur Fotos, auf denen mindestens ein Wort aus diesem Bereich
// vorkommt. 'all' = ohne Einschränkung.
export type VocabTheme = 'all' | VocabCategory;

export const VOCAB_THEME_OPTIONS: { id: VocabTheme; label: string }[] = [
  { id: 'all', label: 'Alles' },
  { id: 'nature', label: 'Natur' },
  { id: 'places', label: 'Stadt & Orte' },
  { id: 'transport', label: 'Unterwegs' },
  { id: 'home', label: 'Zuhause' },
  { id: 'food', label: 'Essen & Trinken' },
  { id: 'animals', label: 'Tiere' },
  { id: 'people', label: 'Menschen' },
  { id: 'activities', label: 'Freizeit' },
];

// Farbe einer Fläche/eines Gegenstands, aus den Pixeln bestimmt.
export type ColorName =
  | 'black'
  | 'white'
  | 'grey'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'lightblue'
  | 'blue'
  | 'turquoise'
  | 'purple'
  | 'pink'
  | 'brown';

// Grobe Lage im Foto (nur, wenn sie eindeutig ist).
export type PhotoPosition = 'left' | 'right' | 'top' | 'bottom';

// Bereich im Foto, in dem eine Vokabel erkannt wurde: die echte Begrenzung
// eines erkannten Objekts oder das Bildfenster, in dem ein Szenen-Label am
// stärksten war. Normalisiert (0-1), Ursprung oben links, x/y = Mittelpunkt.
export interface VocabRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  // true: x/y ist schon der beste Punkt auf der Fläche (aus der
  // Segmentierung) und muss nicht erst innerhalb einer Begrenzung gesucht
  // werden.
  isAnchor?: boolean;
}

// region: null, wenn die Vokabel nur im Gesamtbild erkennbar war - dann gibt
// es bewusst keine erfundene Position.
export interface DetectedVocabItem {
  entry: VocabEntry;
  region: VocabRegion | null;
  // Farbe, nur wenn sie für dieses Wort plausibel und eindeutig ist.
  color?: ColorName | null;
  // Anzahl gleicher Dinge im Foto, nur wenn sie eindeutig ist (2-6).
  count?: number | null;
}

// Endgültiger Platz des Markers auf dem Foto (siehe placeVocabMarkers) -
// null, wenn die Vokabel stattdessen unter dem Foto angeboten wird.
export interface PlacedVocabItem {
  entry: VocabEntry;
  marker: { x: number; y: number } | null;
  color?: ColorName | null;
  count?: number | null;
}

// Lernstand eines Worts in einer Ziel-Sprache (Lernkartei-Prinzip):
// 1 = gerade gelernt, mit jeder richtigen, fälligen Antwort eine Stufe höher
// (größerer Abstand bis zur nächsten Abfrage), bei einem Fehler zurück auf 1.
export interface VocabProgress {
  key: string;
  language: LanguageCode;
  stage: number;
  dueAt: number;
  correctCount: number;
  wrongCount: number;
  firstSeenAt: number;
  lastPracticedAt: number | null;
  // Foto, auf dem das Wort zuerst gelernt wurde (fürs Vokabelbuch).
  photoUri: string | null;
  markerX: number | null;
  markerY: number | null;
}

export type VocabStatus = 'new' | 'practicing' | 'mastered';
