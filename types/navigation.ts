// Liste aller Screens der App-Navigation und deren Übergabe-Parameter.
import { PhotoSource } from './PhotoSource';
import { MemoryPlayer, VocabGoal } from './games';
import { LanguageCode, VocabTheme } from './vocab';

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
};
