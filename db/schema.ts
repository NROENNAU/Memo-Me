// SQL-Anweisungen zum Anlegen der lokalen Datenbank-Tabellen.
// "IF NOT EXISTS" sorgt dafür, dass beim erneuten App-Start nichts überschrieben wird.

// Tabelle "Fotos": ein Eintrag pro Foto aus der Gerätebibliothek, das im Quiz verwendet wird.
export const CREATE_FOTOS_TABLE = `
CREATE TABLE IF NOT EXISTS Fotos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uri TEXT NOT NULL,               -- anzeigbarer Pfad des Fotos (kann sich auf iOS zwischen Abrufen ändern!)
  asset_id TEXT,                   -- stabile Asset-ID aus der Mediathek – DAS ist der eindeutige Schlüssel
  timestamp INTEGER NOT NULL,      -- Aufnahmezeitpunkt (Unix-Millisekunden)
  location TEXT,                   -- Ort als Text, optional
  tags TEXT,                       -- Personen/Schlagwörter als JSON-Array-String, optional
  favorit INTEGER                  -- 1 = als Favorit markiert, NULL/0 = nicht markiert
);
`;

// Tabelle "QuizErgebnisse": ein Eintrag pro beantworteter Quizfrage.
export const CREATE_QUIZ_ERGEBNISSE_TABLE = `
CREATE TABLE IF NOT EXISTS QuizErgebnisse (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  foto_id INTEGER NOT NULL REFERENCES Fotos(id), -- Bezug zum abgefragten Foto
  frage_typ TEXT NOT NULL,                       -- 'WANN' | 'WO' | 'WER' | 'ERINNERUNG' | 'PUZZLE' | 'FOTO_AUSWAHL' | 'PAARCHEN' | 'ZUORDNUNG' | 'KARTE'
  richtig_beantwortet INTEGER NOT NULL,          -- 1 = richtig, 0 = falsch (SQLite kennt kein Boolean)
  punkte INTEGER,                                -- erzielte Punkte (siehe calculateAnswerPoints), NULL bei älteren Einträgen vor Einführung des Punktesystems
  datum INTEGER NOT NULL                         -- Zeitpunkt der Beantwortung (Unix-Millisekunden)
);
`;

// Tabelle "Erinnerungen": vom Nutzer selbst erzählte Geschichten/Namen zu
// einem Foto. Grundlage für persönlichere Quizfragen (z. B. eine spätere
// "Wer"-Frage), die mit der Zeit aus diesen Einträgen entstehen.
export const CREATE_ERINNERUNGEN_TABLE = `
CREATE TABLE IF NOT EXISTS Erinnerungen (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  foto_id INTEGER NOT NULL REFERENCES Fotos(id), -- Bezug zum erzählten Foto
  text TEXT NOT NULL,                            -- vom Nutzer eingegebene Geschichte/Name (leer, falls nur Audio)
  audio_uri TEXT,                                -- Pfad zu einer aufgenommenen Sprachnachricht, optional
  erstellt_am INTEGER NOT NULL                   -- Zeitpunkt der Eingabe (Unix-Millisekunden)
);
`;

// Tabelle "FotoAlben": welchem Album ein Foto zuletzt über die App zugeordnet
// wurde. Nötig, weil iOS (anders als Android) keine Album-Zugehörigkeit pro
// Foto über expo-media-library preisgibt – wir merken uns deshalb selbst,
// was über Memo-Me zugeordnet wurde.
export const CREATE_FOTO_ALBEN_TABLE = `
CREATE TABLE IF NOT EXISTS FotoAlben (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  foto_id INTEGER NOT NULL REFERENCES Fotos(id), -- Bezug zum zugeordneten Foto
  album_id TEXT NOT NULL,                        -- Album-ID in der Gerätemediathek
  album_titel TEXT NOT NULL,                     -- Albumname zum Zeitpunkt der Zuordnung
  zugeordnet_am INTEGER NOT NULL                 -- Zeitpunkt der Zuordnung (Unix-Millisekunden)
);
`;

// Tabelle "Profil": genau eine Zeile mit den persönlichen Einstellungen des
// Nutzers (Spitzname, Profilbild). Es gibt nur ein Profil pro Gerät, deshalb
// feste id = 1 statt AUTOINCREMENT.
export const CREATE_PROFIL_TABLE = `
CREATE TABLE IF NOT EXISTS Profil (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  spitzname TEXT,
  avatar_uri TEXT,
  timer_dauer INTEGER,        -- Sekunden pro Quizfrage, 0 = kein Timer
  puzzle_groesse INTEGER,     -- Raster-Größe fürs Foto-Puzzle (z. B. 2 = 2x2, 3 = 3x3)
  haupt_sprache TEXT,         -- Sprachcode der Hauptsprache fürs Vokabel-Lernspiel (z. B. 'de')
  ziel_sprachen TEXT          -- Ziel-Lernsprachen fürs Vokabel-Lernspiel, als JSON-Array-String (z. B. '["en","ru"]')
);
`;

// Tabelle "FotoKlassifikation": Cache für die on-device Bilderkennung, damit
// dasselbe Foto nicht bei jeder Quizrunde erneut klassifiziert werden muss.
// ist_muell markiert Screenshots/Belege/Dokumente, die nicht ins Quiz sollen.
export const CREATE_FOTO_KLASSIFIKATION_TABLE = `
CREATE TABLE IF NOT EXISTS FotoKlassifikation (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  foto_id INTEGER NOT NULL UNIQUE REFERENCES Fotos(id),
  ist_muell INTEGER NOT NULL,      -- 1 = Screenshot/Beleg/Dokument, 0 = brauchbares Foto
  labels TEXT NOT NULL,            -- roh erkannte Labels als JSON, für spätere Nachjustierung
  klassifiziert_am INTEGER NOT NULL
);
`;

// Tabelle "Gesichter": Gesichts-"Fingerabdrücke" (embeddings), die einer vom
// Nutzer genannten Person zugeordnet sind. Entsteht, sobald jemand bei der
// "Wer ist das?"-Frage einen Namen einträgt – ermöglicht es danach, dieselbe
// Person per Gesichtserkennung auf anderen Fotos wiederzufinden. Nur auf iOS
// befüllt/genutzt (siehe supportsFaceMatching in modules/face-recognition),
// da Android aktuell keine Wiedererkennung zwischen Fotos anbietet.
export const CREATE_GESICHTER_TABLE = `
CREATE TABLE IF NOT EXISTS Gesichter (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  foto_id INTEGER NOT NULL REFERENCES Fotos(id), -- Foto, auf dem das Gesicht benannt wurde
  name TEXT NOT NULL,                            -- vom Nutzer eingegebener Name der Person
  embedding TEXT NOT NULL,                       -- Base64-kodierter Fingerabdruck (siehe compareFaceEmbeddings)
  erstellt_am INTEGER NOT NULL                   -- Zeitpunkt der Eingabe (Unix-Millisekunden)
);
`;

// Tabelle "VokabelFortschritt": Lernstand je Wort und Ziel-Sprache fürs
// Vokabelspiel (Lernkartei-Prinzip, siehe services/vocabProgress.ts).
export const CREATE_VOKABEL_FORTSCHRITT_TABLE = `
CREATE TABLE IF NOT EXISTS VokabelFortschritt (
  wort TEXT NOT NULL,              -- Schlüssel des Wörterbucheintrags
  sprache TEXT NOT NULL,           -- Ziel-Sprache (en, ru, ...)
  stufe INTEGER NOT NULL,          -- 1 = gerade gelernt ... 5 = sitzt sicher
  faellig_am INTEGER NOT NULL,     -- nächste Abfrage ab (Unix-Millisekunden)
  richtig INTEGER NOT NULL,
  falsch INTEGER NOT NULL,
  zuerst_gesehen INTEGER NOT NULL,
  zuletzt_geuebt INTEGER,
  foto_uri TEXT,                   -- Foto, auf dem das Wort gelernt wurde
  marker_x REAL,
  marker_y REAL,
  PRIMARY KEY (wort, sprache)
);
`;

// Tabelle "VokabelFotoAnalyse": Ergebnis der Bilderkennung je Foto, damit
// die Fotoauswahl (Fotos mit neuen Wörtern zuerst) nicht jedes Mal alle
// Fotos neu analysieren muss.
export const CREATE_VOKABEL_FOTO_ANALYSE_TABLE = `
CREATE TABLE IF NOT EXISTS VokabelFotoAnalyse (
  asset_id TEXT PRIMARY KEY,
  uri TEXT NOT NULL,
  version INTEGER NOT NULL,        -- Stand der Erkennung; ältere werden neu analysiert
  ist_muell INTEGER NOT NULL,
  treffer TEXT NOT NULL,           -- rohe Treffer von detectObjects als JSON
  seitenverhaeltnis REAL NOT NULL,
  analysiert_am INTEGER NOT NULL,
  zuletzt_gezeigt INTEGER
);
`;

// Tabelle "VokabelStatistik": Erfahrungspunkte, Tagesserie und Tagesfoto
// (genau eine Zeile, id = 1).
export const CREATE_VOKABEL_STATISTIK_TABLE = `
CREATE TABLE IF NOT EXISTS VokabelStatistik (
  id INTEGER PRIMARY KEY,
  xp INTEGER NOT NULL,
  serie INTEGER NOT NULL,          -- Tage in Folge mit mindestens einer Runde
  letzter_spieltag TEXT,           -- YYYY-MM-DD (lokale Zeit)
  tagesfoto_tag TEXT,
  tagesfoto_asset TEXT,
  tagesfoto_erledigt INTEGER NOT NULL
);
`;

// ---------------------------------------------------------------------------
// Sprachmodus
// ---------------------------------------------------------------------------

// Tabelle "Vokabeln": ein Eintrag pro gelerntem Wort und Zielsprache.
// Grundlage ist das englische Wort aus der on-device Bilderkennung
// (wort_en); die Übersetzungen entstehen auf dem Gerät (Apple Übersetzen).
// box/faellig_am bilden ein einfaches Karteikasten-System (Spaced Repetition).
export const CREATE_VOKABELN_TABLE = `
CREATE TABLE IF NOT EXISTS Vokabeln (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sprache TEXT NOT NULL,            -- Zielsprache, z. B. 'en' oder 'ru'
  wort_en TEXT NOT NULL,            -- englisches Grundwort (aus der Bilderkennung)
  wort TEXT NOT NULL,               -- Wort in der Zielsprache
  umschrift TEXT,                   -- lateinische Umschrift (z. B. bei Russisch)
  uebersetzung_de TEXT,             -- deutsche Bedeutung (mit Artikel, falls vorhanden)
  beispiel TEXT,                    -- Beispielsatz in der Zielsprache
  beispiel_de TEXT,                 -- Beispielsatz auf Deutsch
  box INTEGER NOT NULL DEFAULT 0,   -- Karteikasten-Fach 0-6
  faellig_am INTEGER NOT NULL,      -- nächste Wiederholung (Unix-Millisekunden)
  richtig INTEGER NOT NULL DEFAULT 0,
  falsch INTEGER NOT NULL DEFAULT 0,
  erstellt_am INTEGER NOT NULL,
  UNIQUE (sprache, wort_en)
);
`;

// Tabelle "VokabelFotos": auf welchen eigenen Fotos ein Wort vorkommt.
// Über die stabile Asset-ID, damit das Foto später wieder angezeigt werden kann.
export const CREATE_VOKABEL_FOTOS_TABLE = `
CREATE TABLE IF NOT EXISTS VokabelFotos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vokabel_id INTEGER NOT NULL REFERENCES Vokabeln(id) ON DELETE CASCADE,
  foto_id INTEGER NOT NULL REFERENCES Fotos(id),
  asset_id TEXT NOT NULL,
  foto_uri TEXT NOT NULL,           -- anzeigbarer Mediathek-Pfad (auf iOS stabil: ph://...)
  UNIQUE (vokabel_id, asset_id)
);
`;

// Tabelle "VokabelAntworten": jede Antwort im Vokabel-Quiz - Grundlage für
// die Lernserie (Tage in Folge mit mindestens einer Übung).
export const CREATE_VOKABEL_ANTWORTEN_TABLE = `
CREATE TABLE IF NOT EXISTS VokabelAntworten (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vokabel_id INTEGER NOT NULL,
  richtig INTEGER NOT NULL,
  frage_typ TEXT NOT NULL,          -- 'FOTO_WORT' | 'HOEREN' | 'BEDEUTUNG' | 'LUECKE'
  datum INTEGER NOT NULL
);
`;

// Tabelle "Geschichten": gespeicherte Lerngeschichten aus eigenen Fotos.
export const CREATE_GESCHICHTEN_TABLE = `
CREATE TABLE IF NOT EXISTS Geschichten (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sprache TEXT NOT NULL,
  titel TEXT NOT NULL,
  inhalt TEXT NOT NULL,             -- JSON: Liste aus { assetId, text, deutsch, umschrift }
  erstellt_am INTEGER NOT NULL
);
`;

// Tabelle "KinderSticker": Belohnungen im Kinder-Modus (ein Sticker pro
// geschaffter Spielrunde).
export const CREATE_KINDER_STICKER_TABLE = `
CREATE TABLE IF NOT EXISTS KinderSticker (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sticker TEXT NOT NULL,
  datum INTEGER NOT NULL
);
`;
