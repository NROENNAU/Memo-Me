// Welche Sprachen im Sprachmodus gelernt werden können. Neue Sprachen werden
// hier ergänzt - Voraussetzung ist, dass Apples Übersetzen-Framework das
// Sprachpaar Englisch -> Zielsprache auf dem Gerät anbietet.
export type LanguageCode = 'en' | 'ru';

export interface LearningLanguage {
  code: LanguageCode;
  // Anzeigename auf Deutsch
  name: string;
  flag: string;
  // Stimme für die Sprachausgabe (iOS-Sprachcode)
  speechLanguage: string;
  // Lateinische Umschrift anzeigen (z. B. bei Kyrillisch)
  usesTransliteration: boolean;
}

export const LEARNING_LANGUAGES: Record<LanguageCode, LearningLanguage> = {
  en: { code: 'en', name: 'Englisch', flag: '🇬🇧', speechLanguage: 'en-GB', usesTransliteration: false },
  ru: { code: 'ru', name: 'Russisch', flag: '🇷🇺', speechLanguage: 'ru-RU', usesTransliteration: true },
};

export const LANGUAGE_ORDER: LanguageCode[] = ['en', 'ru'];

// Muttersprache für Bedeutungen und Übersetzungshilfen
export const NATIVE_LANGUAGE = 'de';

// Die Bilderkennung (Apple Vision) liefert ihre Begriffe auf Englisch -
// das ist die Ausgangssprache für alle Übersetzungen.
export const SOURCE_LANGUAGE = 'en';
