// Speichert Lernstand, Foto-Analysen und Statistik des Vokabelspiels lokal
// in SQLite (siehe db/schema.ts).
import { getDatabase } from './database';
import { ImageObjectLabel } from '../modules/image-classifier/src';
import { LanguageCode, VocabProgress } from '../types/vocab';

interface ProgressRow {
  wort: string;
  sprache: string;
  stufe: number;
  faellig_am: number;
  richtig: number;
  falsch: number;
  zuerst_gesehen: number;
  zuletzt_geuebt: number | null;
  foto_uri: string | null;
  marker_x: number | null;
  marker_y: number | null;
}

function toProgress(row: ProgressRow): VocabProgress {
  return {
    key: row.wort,
    language: row.sprache as LanguageCode,
    stage: row.stufe,
    dueAt: row.faellig_am,
    correctCount: row.richtig,
    wrongCount: row.falsch,
    firstSeenAt: row.zuerst_gesehen,
    lastPracticedAt: row.zuletzt_geuebt,
    photoUri: row.foto_uri,
    markerX: row.marker_x,
    markerY: row.marker_y,
  };
}

export async function getAllVocabProgress(): Promise<VocabProgress[]> {
  const rows = await getDatabase().getAllAsync<ProgressRow>('SELECT * FROM VokabelFortschritt');
  return rows.map(toProgress);
}

export async function saveVocabProgress(progress: VocabProgress): Promise<void> {
  await getDatabase().runAsync(
    `INSERT INTO VokabelFortschritt
       (wort, sprache, stufe, faellig_am, richtig, falsch, zuerst_gesehen, zuletzt_geuebt, foto_uri, marker_x, marker_y)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(wort, sprache) DO UPDATE SET
       stufe = excluded.stufe,
       faellig_am = excluded.faellig_am,
       richtig = excluded.richtig,
       falsch = excluded.falsch,
       zuletzt_geuebt = excluded.zuletzt_geuebt,
       foto_uri = COALESCE(VokabelFortschritt.foto_uri, excluded.foto_uri),
       marker_x = COALESCE(VokabelFortschritt.marker_x, excluded.marker_x),
       marker_y = COALESCE(VokabelFortschritt.marker_y, excluded.marker_y)`,
    progress.key,
    progress.language,
    progress.stage,
    progress.dueAt,
    progress.correctCount,
    progress.wrongCount,
    progress.firstSeenAt,
    progress.lastPracticedAt,
    progress.photoUri,
    progress.markerX,
    progress.markerY
  );
}

export interface PhotoAnalysisRow {
  assetId: string;
  uri: string;
  version: number;
  isJunk: boolean;
  hits: ImageObjectLabel[];
  aspectRatio: number;
  lastShownAt: number | null;
}

export async function getPhotoAnalyses(assetIds: string[]): Promise<Map<string, PhotoAnalysisRow>> {
  const result = new Map<string, PhotoAnalysisRow>();
  if (assetIds.length === 0) return result;
  const db = getDatabase();
  // SQLite begrenzt die Zahl der Platzhalter - daher in Stücken abfragen.
  for (let start = 0; start < assetIds.length; start += 400) {
    const chunk = assetIds.slice(start, start + 400);
    const rows = await db.getAllAsync<{
      asset_id: string;
      uri: string;
      version: number;
      ist_muell: number;
      treffer: string;
      seitenverhaeltnis: number;
      zuletzt_gezeigt: number | null;
    }>(
      `SELECT asset_id, uri, version, ist_muell, treffer, seitenverhaeltnis, zuletzt_gezeigt
       FROM VokabelFotoAnalyse WHERE asset_id IN (${chunk.map(() => '?').join(',')})`,
      ...chunk
    );
    for (const row of rows) {
      let hits: ImageObjectLabel[] = [];
      try {
        hits = JSON.parse(row.treffer);
      } catch {
        // Kaputter Eintrag - wird beim nächsten Mal neu analysiert.
        continue;
      }
      result.set(row.asset_id, {
        assetId: row.asset_id,
        uri: row.uri,
        version: row.version,
        isJunk: row.ist_muell === 1,
        hits,
        aspectRatio: row.seitenverhaeltnis,
        lastShownAt: row.zuletzt_gezeigt,
      });
    }
  }
  return result;
}

export async function savePhotoAnalysis(row: PhotoAnalysisRow): Promise<void> {
  await getDatabase().runAsync(
    `INSERT INTO VokabelFotoAnalyse
       (asset_id, uri, version, ist_muell, treffer, seitenverhaeltnis, analysiert_am, zuletzt_gezeigt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(asset_id) DO UPDATE SET
       uri = excluded.uri,
       version = excluded.version,
       ist_muell = excluded.ist_muell,
       treffer = excluded.treffer,
       seitenverhaeltnis = excluded.seitenverhaeltnis,
       analysiert_am = excluded.analysiert_am`,
    row.assetId,
    row.uri,
    row.version,
    row.isJunk ? 1 : 0,
    JSON.stringify(row.hits),
    row.aspectRatio,
    Date.now(),
    row.lastShownAt
  );
}

export async function markPhotoShown(assetId: string): Promise<void> {
  await getDatabase().runAsync(
    'UPDATE VokabelFotoAnalyse SET zuletzt_gezeigt = ? WHERE asset_id = ?',
    Date.now(),
    assetId
  );
}

export interface VocabStats {
  xp: number;
  streakDays: number;
  lastPlayedDay: string | null;
  dailyPhotoDay: string | null;
  dailyPhotoAssetId: string | null;
  dailyPhotoDone: boolean;
}

const EMPTY_STATS: VocabStats = {
  xp: 0,
  streakDays: 0,
  lastPlayedDay: null,
  dailyPhotoDay: null,
  dailyPhotoAssetId: null,
  dailyPhotoDone: false,
};

export async function getVocabStats(): Promise<VocabStats> {
  const row = await getDatabase().getFirstAsync<{
    xp: number;
    serie: number;
    letzter_spieltag: string | null;
    tagesfoto_tag: string | null;
    tagesfoto_asset: string | null;
    tagesfoto_erledigt: number;
  }>('SELECT * FROM VokabelStatistik WHERE id = 1');
  if (!row) return { ...EMPTY_STATS };
  return {
    xp: row.xp,
    streakDays: row.serie,
    lastPlayedDay: row.letzter_spieltag,
    dailyPhotoDay: row.tagesfoto_tag,
    dailyPhotoAssetId: row.tagesfoto_asset,
    dailyPhotoDone: row.tagesfoto_erledigt === 1,
  };
}

export async function saveVocabStats(stats: VocabStats): Promise<void> {
  await getDatabase().runAsync(
    `INSERT INTO VokabelStatistik (id, xp, serie, letzter_spieltag, tagesfoto_tag, tagesfoto_asset, tagesfoto_erledigt)
     VALUES (1, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       xp = excluded.xp,
       serie = excluded.serie,
       letzter_spieltag = excluded.letzter_spieltag,
       tagesfoto_tag = excluded.tagesfoto_tag,
       tagesfoto_asset = excluded.tagesfoto_asset,
       tagesfoto_erledigt = excluded.tagesfoto_erledigt`,
    stats.xp,
    stats.streakDays,
    stats.lastPlayedDay,
    stats.dailyPhotoDay,
    stats.dailyPhotoAssetId,
    stats.dailyPhotoDone ? 1 : 0
  );
}
