// Speichert und liest alles rund um den Sprachmodus: Vokabeln (mit
// Karteikasten-System), auf welchen Fotos ein Wort vorkommt, Quiz-Antworten
// für die Lernserie und gespeicherte Lerngeschichten. Alles lokal in SQLite.
import { getDatabase } from './database';
import { LanguageCode } from '../services/languageConfig';

export interface Vocabulary {
  id: number;
  language: LanguageCode;
  wordEn: string;
  word: string;
  transliteration: string | null;
  meaningDe: string | null;
  example: string | null;
  exampleDe: string | null;
  box: number;
  dueAt: number;
  correctCount: number;
  wrongCount: number;
  createdAt: number;
}

export interface VocabularyWithPhoto extends Vocabulary {
  // Ein (zufälliges) eigenes Foto, auf dem das Wort vorkommt.
  photoUri: string | null;
  photoAssetId: string | null;
}

export interface NewVocabulary {
  language: LanguageCode;
  wordEn: string;
  word: string;
  transliteration: string | null;
  meaningDe: string | null;
  example?: string | null;
  exampleDe?: string | null;
}

export type VocabQuestionType = 'FOTO_WORT' | 'HOEREN' | 'BEDEUTUNG' | 'LUECKE';

interface VocabularyRow {
  id: number;
  sprache: string;
  wort_en: string;
  wort: string;
  umschrift: string | null;
  uebersetzung_de: string | null;
  beispiel: string | null;
  beispiel_de: string | null;
  box: number;
  faellig_am: number;
  richtig: number;
  falsch: number;
  erstellt_am: number;
  foto_uri?: string | null;
  asset_id?: string | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

// Abstände je Karteikasten-Fach in Tagen: neue/falsche Wörter kommen
// sofort wieder, sicher gewusste erst nach Wochen.
export const BOX_INTERVAL_DAYS = [0, 1, 2, 4, 8, 16, 32];
export const MAX_BOX = BOX_INTERVAL_DAYS.length - 1;

function toVocabulary(row: VocabularyRow): VocabularyWithPhoto {
  return {
    id: row.id,
    language: row.sprache as LanguageCode,
    wordEn: row.wort_en,
    word: row.wort,
    transliteration: row.umschrift,
    meaningDe: row.uebersetzung_de,
    example: row.beispiel,
    exampleDe: row.beispiel_de,
    box: row.box,
    dueAt: row.faellig_am,
    correctCount: row.richtig,
    wrongCount: row.falsch,
    createdAt: row.erstellt_am,
    photoUri: row.foto_uri ?? null,
    photoAssetId: row.asset_id ?? null,
  };
}

// Wählt pro Wort zufällig eines der verknüpften Fotos aus.
const SELECT_WITH_PHOTO = `
SELECT v.*,
  (SELECT vf.foto_uri FROM VokabelFotos vf WHERE vf.vokabel_id = v.id ORDER BY RANDOM() LIMIT 1) AS foto_uri,
  NULL AS asset_id
FROM Vokabeln v`;

export async function findVocabulary(language: LanguageCode, wordEn: string): Promise<Vocabulary | null> {
  const db = getDatabase();
  const row = await db.getFirstAsync<VocabularyRow>(
    'SELECT * FROM Vokabeln WHERE sprache = ? AND wort_en = ?',
    language,
    wordEn
  );
  return row ? toVocabulary(row) : null;
}

// Legt ein Wort an (falls es für diese Sprache noch nicht existiert) und gibt
// in jedem Fall die Datenbank-ID zurück. Bestehende Lernstände bleiben erhalten.
export async function upsertVocabulary(entry: NewVocabulary): Promise<number> {
  const db = getDatabase();
  const existing = await findVocabulary(entry.language, entry.wordEn);
  if (existing) {
    await db.runAsync(
      `UPDATE Vokabeln SET
         beispiel = COALESCE(?, beispiel),
         beispiel_de = COALESCE(?, beispiel_de)
       WHERE id = ?`,
      entry.example ?? null,
      entry.exampleDe ?? null,
      existing.id
    );
    return existing.id;
  }

  const now = Date.now();
  const result = await db.runAsync(
    `INSERT INTO Vokabeln
       (sprache, wort_en, wort, umschrift, uebersetzung_de, beispiel, beispiel_de, box, faellig_am, erstellt_am)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    entry.language,
    entry.wordEn,
    entry.word,
    entry.transliteration,
    entry.meaningDe,
    entry.example ?? null,
    entry.exampleDe ?? null,
    now,
    now
  );
  return result.lastInsertRowId;
}

export async function saveExample(vocabularyId: number, example: string, exampleDe: string | null): Promise<void> {
  const db = getDatabase();
  await db.runAsync('UPDATE Vokabeln SET beispiel = ?, beispiel_de = ? WHERE id = ?', example, exampleDe, vocabularyId);
}

export async function linkVocabularyToPhoto(
  vocabularyId: number,
  fotoId: number,
  assetId: string,
  photoUri: string
): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    'INSERT OR IGNORE INTO VokabelFotos (vokabel_id, foto_id, asset_id, foto_uri) VALUES (?, ?, ?, ?)',
    vocabularyId,
    fotoId,
    assetId,
    photoUri
  );
}

// Alle englischen Grundwörter, die für eine Sprache schon im Wortbuch stehen.
export async function listSavedWordsEn(language: LanguageCode): Promise<Set<string>> {
  const db = getDatabase();
  const rows = await db.getAllAsync<{ wort_en: string }>('SELECT wort_en FROM Vokabeln WHERE sprache = ?', language);
  return new Set(rows.map((row) => row.wort_en));
}

export async function listVocabulary(language: LanguageCode): Promise<VocabularyWithPhoto[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync<VocabularyRow>(
    `${SELECT_WITH_PHOTO} WHERE v.sprache = ? ORDER BY v.erstellt_am DESC`,
    language
  );
  return rows.map(toVocabulary);
}

// Fällige Wörter zuerst (am längsten überfällig zuerst), bis zum Limit.
export async function listDueVocabulary(language: LanguageCode, limit: number): Promise<VocabularyWithPhoto[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync<VocabularyRow>(
    `${SELECT_WITH_PHOTO} WHERE v.sprache = ? AND v.faellig_am <= ? ORDER BY v.faellig_am ASC LIMIT ?`,
    language,
    Date.now(),
    limit
  );
  return rows.map(toVocabulary);
}

// Zufällige Wörter derselben Sprache - als falsche Antwortmöglichkeiten.
export async function listRandomVocabulary(
  language: LanguageCode,
  excludeIds: number[],
  limit: number
): Promise<VocabularyWithPhoto[]> {
  const db = getDatabase();
  const placeholders = excludeIds.map(() => '?').join(',');
  const exclusion = excludeIds.length > 0 ? `AND v.id NOT IN (${placeholders})` : '';
  const rows = await db.getAllAsync<VocabularyRow>(
    `${SELECT_WITH_PHOTO} WHERE v.sprache = ? ${exclusion} ORDER BY RANDOM() LIMIT ?`,
    language,
    ...excludeIds,
    limit
  );
  return rows.map(toVocabulary);
}

export async function countVocabulary(language: LanguageCode): Promise<{ total: number; due: number; mastered: number }> {
  const db = getDatabase();
  const row = await db.getFirstAsync<{ total: number; due: number; mastered: number }>(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(CASE WHEN faellig_am <= ? THEN 1 ELSE 0 END), 0) AS due,
       COALESCE(SUM(CASE WHEN box >= 4 THEN 1 ELSE 0 END), 0) AS mastered
     FROM Vokabeln WHERE sprache = ?`,
    Date.now(),
    language
  );
  return { total: row?.total ?? 0, due: row?.due ?? 0, mastered: row?.mastered ?? 0 };
}

// Karteikasten-Logik: richtig -> ein Fach weiter, falsch -> zurück auf Fach 0.
export async function recordVocabularyAnswer(
  vocabulary: Vocabulary,
  correct: boolean,
  questionType: VocabQuestionType
): Promise<void> {
  const db = getDatabase();
  const now = Date.now();
  const nextBox = correct ? Math.min(vocabulary.box + 1, MAX_BOX) : 0;
  // Falsche Antworten kommen in derselben Sitzung nicht sofort wieder,
  // aber noch am selben Tag (10 Minuten Pause).
  const nextDue = correct ? now + BOX_INTERVAL_DAYS[nextBox] * DAY_MS : now + 10 * 60 * 1000;

  await db.runAsync(
    `UPDATE Vokabeln SET box = ?, faellig_am = ?, richtig = richtig + ?, falsch = falsch + ? WHERE id = ?`,
    nextBox,
    nextDue,
    correct ? 1 : 0,
    correct ? 0 : 1,
    vocabulary.id
  );
  await db.runAsync(
    'INSERT INTO VokabelAntworten (vokabel_id, richtig, frage_typ, datum) VALUES (?, ?, ?, ?)',
    vocabulary.id,
    correct ? 1 : 0,
    questionType,
    now
  );
}

export async function deleteVocabulary(vocabularyId: number): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM VokabelFotos WHERE vokabel_id = ?', vocabularyId);
  await db.runAsync('DELETE FROM Vokabeln WHERE id = ?', vocabularyId);
}

function localDayKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

// Lernserie: wie viele Tage in Folge (bis heute oder gestern) mindestens
// eine Vokabel beantwortet wurde.
export async function getLearningStreak(): Promise<{ days: number; practicedToday: boolean }> {
  const db = getDatabase();
  const since = Date.now() - 400 * DAY_MS;
  const rows = await db.getAllAsync<{ datum: number }>(
    'SELECT datum FROM VokabelAntworten WHERE datum >= ? ORDER BY datum DESC',
    since
  );
  const days = new Set(rows.map((row) => localDayKey(row.datum)));

  const cursor = new Date();
  const practicedToday = days.has(localDayKey(cursor.getTime()));
  if (!practicedToday) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (days.has(localDayKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { days: streak, practicedToday };
}

// --- Lerngeschichten -------------------------------------------------------

export interface StoryLine {
  assetId: string;
  photoUri: string;
  text: string;
  german: string | null;
  transliteration: string | null;
}

export interface SavedStory {
  id: number;
  language: LanguageCode;
  title: string;
  lines: StoryLine[];
  createdAt: number;
}

export async function saveStory(language: LanguageCode, title: string, lines: StoryLine[]): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    'INSERT INTO Geschichten (sprache, titel, inhalt, erstellt_am) VALUES (?, ?, ?, ?)',
    language,
    title,
    JSON.stringify(lines),
    Date.now()
  );
  return result.lastInsertRowId;
}

export async function listStories(language: LanguageCode): Promise<SavedStory[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync<{ id: number; sprache: string; titel: string; inhalt: string; erstellt_am: number }>(
    'SELECT * FROM Geschichten WHERE sprache = ? ORDER BY erstellt_am DESC',
    language
  );
  return rows.map((row) => {
    let lines: StoryLine[] = [];
    try {
      lines = JSON.parse(row.inhalt) as StoryLine[];
    } catch {
      lines = [];
    }
    return { id: row.id, language: row.sprache as LanguageCode, title: row.titel, lines, createdAt: row.erstellt_am };
  });
}

export async function deleteStory(storyId: number): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM Geschichten WHERE id = ?', storyId);
}

// --- Lernsprache im Profil -------------------------------------------------

export async function getLearningLanguage(): Promise<LanguageCode | null> {
  const db = getDatabase();
  const row = await db.getFirstAsync<{ lern_sprache: string | null }>('SELECT lern_sprache FROM Profil WHERE id = 1');
  return (row?.lern_sprache as LanguageCode | null) ?? null;
}

export async function saveLearningLanguage(language: LanguageCode): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    `INSERT INTO Profil (id, lern_sprache) VALUES (1, ?)
     ON CONFLICT(id) DO UPDATE SET lern_sprache = excluded.lern_sprache`,
    language
  );
}

// --- Fotos für Lerngeschichten --------------------------------------------

export interface StoryPhotoCandidate {
  fotoId: number;
  assetId: string;
  photoUri: string;
  timestamp: number;
  // Rohwert aus Fotos.location ("lat,lon"), falls vorhanden.
  location: string | null;
  wordsEn: string[];
}

// Zufällige eigene Fotos, zu denen schon Wörter im Wortbuch stehen - daraus
// entsteht eine Lerngeschichte, die die bekannten Wörter wiederholt.
export async function listStoryPhotoCandidates(language: LanguageCode, limit: number): Promise<StoryPhotoCandidate[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync<{
    foto_id: number;
    asset_id: string;
    foto_uri: string;
    timestamp: number;
    location: string | null;
    words: string;
  }>(
    `SELECT vf.foto_id, vf.asset_id, MAX(vf.foto_uri) AS foto_uri, f.timestamp, f.location,
            GROUP_CONCAT(v.wort_en, '|') AS words
     FROM VokabelFotos vf
     JOIN Vokabeln v ON v.id = vf.vokabel_id
     JOIN Fotos f ON f.id = vf.foto_id
     WHERE v.sprache = ?
     GROUP BY vf.asset_id
     ORDER BY RANDOM()
     LIMIT ?`,
    language,
    limit
  );
  return rows
    .map((row) => ({
      fotoId: row.foto_id,
      assetId: row.asset_id,
      photoUri: row.foto_uri,
      timestamp: row.timestamp,
      location: row.location,
      wordsEn: row.words ? row.words.split('|') : [],
    }))
    .sort((a, b) => a.timestamp - b.timestamp);
}
