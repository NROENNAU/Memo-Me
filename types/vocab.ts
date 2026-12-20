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

// Wort + ein Beispielsatz, der das Wort im Kontext zeigt - in einer
// bestimmten Sprache.
export interface VocabTranslation {
  word: string;
  example: string;
}

// 'thing': ein klar abgegrenzter Gegenstand, den das echte
// Objekterkennungsmodell (siehe modules/image-classifier, detectObjects)
// mit einer tatsächlichen Begrenzung liefern kann (Person, Hund, Auto, ...).
// 'scene': ein großer Szenenbestandteil ohne harte Kontur (Himmel, Meer,
// Wald, ...), für den es bewusst keine erfundene Position gibt - kommt nur
// aus der Gesamtbild-Klassifikation und wird in der Oberfläche entsprechend
// unverbindlich dargestellt (siehe VocabGameScreen).
export type VocabKind = 'thing' | 'scene';

// Ein Vokabel-Eintrag: dieselbe Sache, benannt in jeder unterstützten
// Sprache - plus die Stichwörter, über die ein von der Bilderkennung
// geliefertes Roh-Label (Apple Vision auf iOS, ML Kit/TensorFlow Lite auf
// Android - beide mit eigener, unterschiedlicher Begriffsliste) diesem
// Eintrag zugeordnet wird.
export interface VocabEntry {
  key: string;
  kind: VocabKind;
  aliases: string[];
  translations: Record<LanguageCode, VocabTranslation>;
}

// Ein im aktuellen Foto erkanntes, einem Vokabel-Eintrag zugeordnetes
// Objekt. Bei kind: 'thing' mit echter Position/Größe im Foto (siehe
// modules/image-classifier, detectObjects) - normalisiert (0-1), Ursprung
// oben links, x/y bezeichnen den Mittelpunkt der Begrenzung. Bei
// kind: 'scene' gibt es bewusst keine Position.
export type DetectedVocabItem =
  | { entry: VocabEntry; kind: 'thing'; x: number; y: number; width: number; height: number }
  | { entry: VocabEntry; kind: 'scene' };
