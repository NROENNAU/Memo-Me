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

// Wort + ein Beispielsatz, der das Wort im Kontext zeigt - in einer
// bestimmten Sprache.
export interface VocabTranslation {
  word: string;
  example: string;
}

// Ein Vokabel-Eintrag: dieselbe Sache, benannt in jeder unterstützten
// Sprache - plus die Stichwörter, über die ein von der Bilderkennung
// geliefertes Roh-Label (Apple Vision auf iOS, ML Kit auf Android - beide
// mit eigener, unterschiedlicher Begriffsliste) diesem Eintrag zugeordnet wird.
export interface VocabEntry {
  key: string;
  aliases: string[];
  translations: Record<LanguageCode, VocabTranslation>;
}

// Ein im aktuellen Foto erkanntes, einem Vokabel-Eintrag zugeordnetes
// Objekt, mit seiner echten Position und Größe im Foto (siehe
// modules/image-classifier, detectObjects) - normalisiert (0-1), Ursprung
// oben links. x/y bezeichnen den Mittelpunkt der Begrenzung.
export interface DetectedVocabItem {
  entry: VocabEntry;
  x: number;
  y: number;
  width: number;
  height: number;
}
