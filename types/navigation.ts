// Liste aller Screens der App-Navigation und deren Übergabe-Parameter.
import { PhotoSource } from './PhotoSource';
import { MemoryPlayer, VocabGoal } from './games';
import { LanguageCode, VocabTheme } from './vocab';
import { LanguageCode as LearningLanguageCode } from '../services/languageConfig';

export type RootStackParamList = {
  Onboarding: undefined;
  PhotoSource: undefined;
  // Nach der Fotoquellen-Auswahl: welches Spiel und mit wie vielen
  // Spielern/welchen Namen gespielt wird.
  GameSelection: { source: PhotoSource };
  MemoryGame: { source: PhotoSource; players: MemoryPlayer[]; gridSize: number };
  VocabGame: {
    source: PhotoSource;
    homeLanguage: LanguageCode;
    targetLanguages: LanguageCode[];
    players: MemoryPlayer[];
    goal: VocabGoal;
    theme: VocabTheme;
    // Tagesfoto: ein Foto, alle Aufgaben, doppelte Punkte, einmal am Tag.
    isDaily?: boolean;
  };
  // Alle bisher gelernten Wörter mit dem Foto, auf dem sie gelernt wurden.
  VocabBook: { homeLanguage: LanguageCode; targetLanguages: LanguageCode[] };
  // Der bisherige gemischte Quiz-Bildschirm - bleibt registriert, ist aber
  // nicht mehr über den normalen Einstieg (PhotoSource -> GameSelection)
  // erreichbar, seit die App auf einzelne, fokussierte Spiele umgestellt wurde.
  PhotoSwipe: { source: PhotoSource };
  Settings: undefined;
  // Sprachmodus: Wörter aus eigenen Fotos lernen
  // Kinder-Modus (ohne Lesen); ohne source gilt die Fotoquelle aus dem Elternbereich
  LanguageHome: { source?: PhotoSource } | undefined;
  KidDiscovery: { language: LearningLanguageCode; source: PhotoSource };
  KidQuiz: { language: LearningLanguageCode; source: PhotoSource };
  KidStory: { language: LearningLanguageCode };
  KidAlbum: { language: LearningLanguageCode };
  // Elternbereich + Erwachsenen-Ansichten
  LanguageParent: { source?: PhotoSource } | undefined;
  WordDiscovery: { source: PhotoSource; language: LearningLanguageCode };
  VocabQuiz: { language: LearningLanguageCode; extraRound?: boolean };
  Story: { language: LearningLanguageCode };
  Wordbook: { language: LearningLanguageCode };
};
