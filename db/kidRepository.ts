// Einstellungen und Belohnungen des Kinder-Modus im Sprachmodus.
import { getDatabase } from './database';
import { LanguageCode } from '../services/languageConfig';
import { PhotoSource } from '../types/PhotoSource';

// --- Freigegebene Sprachen -------------------------------------------------

// Welche Sprachen das Kind selbst wählen darf (Eltern legen das fest).
export async function getKidLanguages(): Promise<LanguageCode[]> {
  const db = getDatabase();
  const row = await db.getFirstAsync<{ kinder_sprachen: string | null }>('SELECT kinder_sprachen FROM Profil WHERE id = 1');
  const languages = (row?.kinder_sprachen ?? '')
    .split(',')
    .filter((code): code is LanguageCode => code === 'en' || code === 'ru');
  return languages.length > 0 ? languages : ['en'];
}

export async function saveKidLanguages(languages: LanguageCode[]): Promise<void> {
  const db = getDatabase();
  const value = languages.length > 0 ? languages.join(',') : 'en';
  await db.runAsync(
    `INSERT INTO Profil (id, kinder_sprachen) VALUES (1, ?)
     ON CONFLICT(id) DO UPDATE SET kinder_sprachen = excluded.kinder_sprachen`,
    value
  );
}

// --- Fotoquelle für den Kinder-Modus ----------------------------------------

export async function getKidPhotoSource(): Promise<PhotoSource> {
  const db = getDatabase();
  const row = await db.getFirstAsync<{ kinder_fotoquelle: string | null }>('SELECT kinder_fotoquelle FROM Profil WHERE id = 1');
  if (row?.kinder_fotoquelle) {
    try {
      return JSON.parse(row.kinder_fotoquelle) as PhotoSource;
    } catch {
      // ungültiger Eintrag -> Standard
    }
  }
  return { type: 'recent' };
}

export async function saveKidPhotoSource(source: PhotoSource): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    `INSERT INTO Profil (id, kinder_fotoquelle) VALUES (1, ?)
     ON CONFLICT(id) DO UPDATE SET kinder_fotoquelle = excluded.kinder_fotoquelle`,
    JSON.stringify(source)
  );
}

// --- Sticker ---------------------------------------------------------------

export async function addSticker(sticker: string): Promise<void> {
  const db = getDatabase();
  await db.runAsync('INSERT INTO KinderSticker (sticker, datum) VALUES (?, ?)', sticker, Date.now());
}

export async function listStickers(): Promise<string[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync<{ sticker: string }>('SELECT sticker FROM KinderSticker ORDER BY datum DESC');
  return rows.map((row) => row.sticker);
}
