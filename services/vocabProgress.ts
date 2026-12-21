// Lernfortschritt im Vokabelspiel nach dem Lernkartei-Prinzip: Jedes Wort
// hat je Ziel-Sprache eine Stufe. Eine richtige Antwort auf ein fälliges
// Wort hebt es eine Stufe höher und schiebt die nächste Abfrage weiter
// hinaus; ein Fehler setzt es auf Stufe 1 zurück. So kommen neue und
// wackelige Wörter oft, sichere Wörter nur noch selten dran.
import {
  getAllVocabProgress,
  getVocabStats,
  saveVocabProgress,
  saveVocabStats,
  VocabStats,
} from '../db/vocabRepository';
import { LanguageCode, VocabProgress, VocabStatus } from '../types/vocab';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

export const MAX_STAGE = 5;
// Abstand bis zur nächsten Abfrage, wenn ein Wort diese Stufe erreicht.
const STAGE_INTERVALS: Record<number, number> = {
  1: 0,
  2: 1 * DAY,
  3: 3 * DAY,
  4: 7 * DAY,
  5: 21 * DAY,
};
// Ab dieser Stufe "sitzt" ein Wort.
export const MASTERED_STAGE = 4;

export type ProgressMap = Map<string, VocabProgress>;

function progressId(key: string, language: LanguageCode): string {
  return `${key}:${language}`;
}

export async function loadProgressMap(): Promise<ProgressMap> {
  const all = await getAllVocabProgress();
  return new Map(all.map((progress) => [progressId(progress.key, progress.language), progress]));
}

export function getProgress(map: ProgressMap, key: string, language: LanguageCode): VocabProgress | undefined {
  return map.get(progressId(key, language));
}

export function isDue(progress: VocabProgress, now = Date.now()): boolean {
  return progress.dueAt <= now;
}

export function statusOf(progress: VocabProgress | undefined): VocabStatus {
  if (!progress) return 'new';
  return progress.stage >= MASTERED_STAGE ? 'mastered' : 'practicing';
}

// Wort zum ersten Mal gelernt (Karte angesehen): Stufe 1, sofort fällig -
// damit es noch in derselben Runde abgefragt werden kann.
export async function recordLearned(
  map: ProgressMap,
  key: string,
  languages: LanguageCode[],
  photo: { uri: string; marker: { x: number; y: number } | null }
): Promise<void> {
  const now = Date.now();
  for (const language of languages) {
    if (getProgress(map, key, language)) continue;
    const progress: VocabProgress = {
      key,
      language,
      stage: 1,
      dueAt: now,
      correctCount: 0,
      wrongCount: 0,
      firstSeenAt: now,
      lastPracticedAt: null,
      photoUri: photo.uri,
      markerX: photo.marker?.x ?? null,
      markerY: photo.marker?.y ?? null,
    };
    map.set(progressId(key, language), progress);
    await saveVocabProgress(progress);
  }
}

// Ergebnis einer Aufgabe. Liefert true, wenn das Wort dadurch eine Stufe
// aufgestiegen ist.
export async function recordAnswer(
  map: ProgressMap,
  key: string,
  language: LanguageCode,
  isCorrect: boolean,
  photo: { uri: string; marker: { x: number; y: number } | null }
): Promise<boolean> {
  const now = Date.now();
  const existing = getProgress(map, key, language);
  const progress: VocabProgress = existing
    ? { ...existing }
    : {
        key,
        language,
        stage: 1,
        dueAt: now,
        correctCount: 0,
        wrongCount: 0,
        firstSeenAt: now,
        lastPracticedAt: null,
        photoUri: photo.uri,
        markerX: photo.marker?.x ?? null,
        markerY: photo.marker?.y ?? null,
      };

  let leveledUp = false;
  if (isCorrect) {
    progress.correctCount += 1;
    // Nur eine fällige Antwort zählt für die nächste Stufe - zehnmal
    // dasselbe Wort am selben Abend macht es noch nicht "sicher".
    if (isDue(progress, now) && progress.stage < MAX_STAGE) {
      progress.stage += 1;
      progress.dueAt = now + STAGE_INTERVALS[progress.stage];
      leveledUp = true;
    } else if (isDue(progress, now)) {
      progress.dueAt = now + 60 * DAY;
    }
  } else {
    progress.wrongCount += 1;
    progress.stage = 1;
    progress.dueAt = now;
  }
  progress.lastPracticedAt = now;

  map.set(progressId(key, language), progress);
  await saveVocabProgress(progress);
  return leveledUp;
}

// MARK: - Erfahrungspunkte, Level, Tagesserie

// Level n braucht insgesamt 250 * n * (n - 1) / 2 XP: 0, 250, 750, 1500, ...
export function levelForXp(xp: number): { level: number; current: number; needed: number } {
  let level = 1;
  while (xp >= (250 * (level + 1) * level) / 2) level += 1;
  const levelStart = (250 * level * (level - 1)) / 2;
  const levelEnd = (250 * (level + 1) * level) / 2;
  return { level, current: xp - levelStart, needed: levelEnd - levelStart };
}

export function todayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function yesterdayKey(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return todayKey(date);
}

// Aktuelle Serie: zählt nur, wenn zuletzt heute oder gestern gespielt wurde.
export function currentStreak(stats: VocabStats): number {
  if (stats.lastPlayedDay === todayKey() || stats.lastPlayedDay === yesterdayKey()) {
    return stats.streakDays;
  }
  return 0;
}

export async function loadStats(): Promise<VocabStats> {
  return getVocabStats();
}

// Nach einer gespielten Runde: XP gutschreiben und Tagesserie fortführen.
export async function recordRoundPlayed(xpGained: number, options: { dailyPhotoDone?: boolean } = {}): Promise<VocabStats> {
  const stats = await getVocabStats();
  const today = todayKey();
  if (stats.lastPlayedDay !== today) {
    stats.streakDays = stats.lastPlayedDay === yesterdayKey() ? stats.streakDays + 1 : 1;
    stats.lastPlayedDay = today;
  }
  stats.xp += Math.max(0, Math.round(xpGained));
  if (options.dailyPhotoDone) {
    stats.dailyPhotoDay = today;
    stats.dailyPhotoDone = true;
  }
  await saveVocabStats(stats);
  return stats;
}

// Tagesfoto: einmal am Tag festgelegt, damit es bei erneutem Öffnen
// dasselbe Foto bleibt.
export async function getDailyPhotoAssetId(): Promise<{ assetId: string | null; done: boolean }> {
  const stats = await getVocabStats();
  if (stats.dailyPhotoDay !== todayKey()) return { assetId: null, done: false };
  return { assetId: stats.dailyPhotoAssetId, done: stats.dailyPhotoDone };
}

export async function setDailyPhotoAssetId(assetId: string): Promise<void> {
  const stats = await getVocabStats();
  stats.dailyPhotoDay = todayKey();
  stats.dailyPhotoAssetId = assetId;
  stats.dailyPhotoDone = false;
  await saveVocabStats(stats);
}
