// Speichert und liest das lokale Nutzerprofil (Spitzname, Profilbild,
// Timer-Dauer, Puzzle-Schwierigkeit und Sprach-Einstellungen fürs
// Vokabel-Lernspiel). Es gibt nur ein Profil pro Gerät (feste id = 1).
import { getDatabase } from './database';
import { LanguageCode } from '../types/vocab';

// Startwerte für neue Profile, bis der Nutzer das in den Einstellungen ändert.
export const DEFAULT_TIMER_SECONDS = 20;
// 2x2 (4 Teile) ist zum Start deutlich zugänglicher als 3x3 (9 Teile) - wer
// mag, kann in den Einstellungen auf die schwerere Variante wechseln.
export const DEFAULT_PUZZLE_GRID_SIZE = 2;
export const DEFAULT_HOME_LANGUAGE: LanguageCode = 'de';
export const DEFAULT_TARGET_LANGUAGES: LanguageCode[] = ['en'];

export interface Profile {
  nickname: string | null;
  avatarUri: string | null;
  // Sekunden pro Quizfrage, bevor sie automatisch als falsch gewertet wird.
  // 0 bedeutet: kein Timer, unbegrenzt Zeit.
  timerSeconds: number;
  // Raster-Größe fürs Foto-Puzzle (2 = 2x2/4 Teile, 3 = 3x3/9 Teile).
  puzzleGridSize: number;
  // Hauptsprache und Ziel-Lernsprache(n) fürs Vokabel-Lernspiel - Vorschlag
  // beim Start einer Runde (siehe GameSelectionScreen), dort je Runde änderbar.
  homeLanguage: LanguageCode;
  targetLanguages: LanguageCode[];
}

export async function getProfile(): Promise<Profile> {
  const db = getDatabase();
  const row = await db.getFirstAsync<{
    spitzname: string | null;
    avatar_uri: string | null;
    timer_dauer: number | null;
    puzzle_groesse: number | null;
    haupt_sprache: string | null;
    ziel_sprachen: string | null;
  }>(
    'SELECT spitzname, avatar_uri, timer_dauer, puzzle_groesse, haupt_sprache, ziel_sprachen FROM Profil WHERE id = 1'
  );

  let targetLanguages = DEFAULT_TARGET_LANGUAGES;
  if (row?.ziel_sprachen) {
    try {
      const parsed = JSON.parse(row.ziel_sprachen);
      if (Array.isArray(parsed) && parsed.length > 0) targetLanguages = parsed;
    } catch {
      // Ungültiger/alter Wert - beim Default bleiben statt abzustürzen.
    }
  }

  return {
    nickname: row?.spitzname ?? null,
    avatarUri: row?.avatar_uri ?? null,
    timerSeconds: row?.timer_dauer ?? DEFAULT_TIMER_SECONDS,
    puzzleGridSize: row?.puzzle_groesse ?? DEFAULT_PUZZLE_GRID_SIZE,
    homeLanguage: (row?.haupt_sprache as LanguageCode | null) ?? DEFAULT_HOME_LANGUAGE,
    targetLanguages,
  };
}

export async function saveProfile(profile: Profile): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    `INSERT INTO Profil (id, spitzname, avatar_uri, timer_dauer, puzzle_groesse, haupt_sprache, ziel_sprachen)
     VALUES (1, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       spitzname = excluded.spitzname,
       avatar_uri = excluded.avatar_uri,
       timer_dauer = excluded.timer_dauer,
       puzzle_groesse = excluded.puzzle_groesse,
       haupt_sprache = excluded.haupt_sprache,
       ziel_sprachen = excluded.ziel_sprachen`,
    profile.nickname,
    profile.avatarUri,
    profile.timerSeconds,
    profile.puzzleGridSize,
    profile.homeLanguage,
    JSON.stringify(profile.targetLanguages)
  );
}
