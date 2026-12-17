import type { SQLiteDatabase } from "expo-sqlite";

export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS app_preferences (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reading_progress (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      surah_number INTEGER NOT NULL DEFAULT 1,
      ayah_number INTEGER NOT NULL DEFAULT 1,
      page_number INTEGER,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id TEXT PRIMARY KEY NOT NULL,
      surah_number INTEGER NOT NULL,
      ayah_number INTEGER NOT NULL,
      label TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (surah_number, ayah_number)
    );

    CREATE TABLE IF NOT EXISTS content_packs (
      id TEXT PRIMARY KEY NOT NULL,
      kind TEXT NOT NULL,
      edition TEXT NOT NULL,
      version TEXT NOT NULL,
      installed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      checksum_sha256 TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS surahs (
      number INTEGER PRIMARY KEY CHECK (number BETWEEN 1 AND 114),
      name_ar TEXT NOT NULL,
      name_transliteration TEXT,
      revelation_type TEXT,
      ayah_count INTEGER NOT NULL CHECK (ayah_count > 0)
    );

    CREATE TABLE IF NOT EXISTS ayahs (
      surah_number INTEGER NOT NULL REFERENCES surahs(number) ON DELETE CASCADE,
      number INTEGER NOT NULL CHECK (number > 0),
      text_uthmani TEXT NOT NULL,
      juz_number INTEGER,
      hizb_number INTEGER,
      page_number INTEGER,
      PRIMARY KEY (surah_number, number)
    );

    CREATE INDEX IF NOT EXISTS idx_ayahs_text ON ayahs(text_uthmani);
    CREATE INDEX IF NOT EXISTS idx_ayahs_page ON ayahs(page_number);
    CREATE INDEX IF NOT EXISTS idx_ayahs_juz ON ayahs(juz_number);
  `);
}

export async function savePreference(
  db: SQLiteDatabase,
  key: string,
  value: string,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO app_preferences (key, value, updated_at)
     VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value,
       updated_at = CURRENT_TIMESTAMP`,
    key,
    value,
  );
}

export async function getPreference(
  db: SQLiteDatabase,
  key: string,
): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM app_preferences WHERE key = ?",
    key,
  );
  return row?.value ?? null;
}
