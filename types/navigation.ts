// Liste aller Screens der App-Navigation und deren Übergabe-Parameter.
import { PhotoSource } from './PhotoSource';
import { MemoryPlayer } from './games';
import { LanguageCode } from '../services/languageConfig';

export type RootStackParamList = {
  Onboarding: undefined;
  PhotoSource: undefined;
  // Nach der Fotoquellen-Auswahl: welches Spiel und mit wie vielen
  // Spielern/welchen Namen gespielt wird.
  GameSelection: { source: PhotoSource };
  MemoryGame: { source: PhotoSource; players: MemoryPlayer[] };
  // Der bisherige gemischte Quiz-Bildschirm - bleibt registriert, ist aber
  // nicht mehr über den normalen Einstieg (PhotoSource -> GameSelection)
  // erreichbar, seit die App auf einzelne, fokussierte Spiele umgestellt wurde.
  PhotoSwipe: { source: PhotoSource };
  Settings: undefined;
  // Sprachmodus: Wörter aus eigenen Fotos lernen
  // Kinder-Modus (ohne Lesen); ohne source gilt die Fotoquelle aus dem Elternbereich
  LanguageHome: { source?: PhotoSource } | undefined;
  KidDiscovery: { language: LanguageCode; source: PhotoSource };
  KidQuiz: { language: LanguageCode; source: PhotoSource };
  KidStory: { language: LanguageCode };
  KidAlbum: { language: LanguageCode };
  // Elternbereich + Erwachsenen-Ansichten
  LanguageParent: { source?: PhotoSource } | undefined;
  WordDiscovery: { source: PhotoSource; language: LanguageCode };
  VocabQuiz: { language: LanguageCode; extraRound?: boolean };
  Story: { language: LanguageCode };
  Wordbook: { language: LanguageCode };
};
