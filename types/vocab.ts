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
}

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
}

// Endgültiger Platz des Markers auf dem Foto (siehe placeVocabMarkers) -
// null, wenn die Vokabel stattdessen unter dem Foto angeboten wird.
export interface PlacedVocabItem {
  entry: VocabEntry;
  marker: { x: number; y: number } | null;
}
