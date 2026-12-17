import type { SQLiteDatabase } from "expo-sqlite";

export type SurahSummary = {
  number: number;
  name_ar: string;
  name_transliteration: string | null;
  revelation_type: string | null;
  ayah_count: number;
};

export type AyahRecord = {
  surah_number: number;
  number: number;
  text_uthmani: string;
  juz_number: number | null;
  hizb_number: number | null;
  page_number: number | null;
};

export async function listSurahs(db: SQLiteDatabase): Promise<SurahSummary[]> {
  return db.getAllAsync<SurahSummary>(
    "SELECT number, name_ar, name_transliteration, revelation_type, ayah_count FROM surahs ORDER BY number",
  );
}

export async function getSurah(
  db: SQLiteDatabase,
  number: number,
): Promise<SurahSummary | null> {
  return (await db.getFirstAsync<SurahSummary>(
    "SELECT number, name_ar, name_transliteration, revelation_type, ayah_count FROM surahs WHERE number = ?",
    number,
  )) ?? null;
}

export async function getAyahs(
  db: SQLiteDatabase,
  surahNumber: number,
): Promise<AyahRecord[]> {
  return db.getAllAsync<AyahRecord>(
    "SELECT surah_number, number, text_uthmani, juz_number, hizb_number, page_number FROM ayahs WHERE surah_number = ? ORDER BY number",
    surahNumber,
  );
}

export async function searchAyahs(
  db: SQLiteDatabase,
  query: string,
  limit = 50,
): Promise<AyahRecord[]> {
  const normalized = query.trim();
  if (normalized.length < 2) return [];
  return db.getAllAsync<AyahRecord>(
    `SELECT surah_number, number, text_uthmani, juz_number, hizb_number, page_number
     FROM ayahs WHERE text_uthmani LIKE ? ORDER BY surah_number, number LIMIT ?`,
    `%${normalized}%`,
    Math.max(1, Math.min(limit, 100)),
  );
}

export async function saveReadingProgress(
  db: SQLiteDatabase,
  surahNumber: number,
  ayahNumber: number,
  pageNumber?: number,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO reading_progress (id, surah_number, ayah_number, page_number, updated_at)
     VALUES (1, ?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(id) DO UPDATE SET
       surah_number = excluded.surah_number,
       ayah_number = excluded.ayah_number,
       page_number = excluded.page_number,
       updated_at = CURRENT_TIMESTAMP`,
    surahNumber,
    ayahNumber,
    pageNumber ?? null,
  );
}

export type BookmarkRecord = {
  id: string;
  surah_number: number;
  ayah_number: number;
  label: string | null;
  created_at: string;
};

export async function listBookmarks(db: SQLiteDatabase): Promise<BookmarkRecord[]> {
  return db.getAllAsync<BookmarkRecord>(
    "SELECT id, surah_number, ayah_number, label, created_at FROM bookmarks ORDER BY created_at DESC",
  );
}

export async function addBookmark(
  db: SQLiteDatabase,
  surahNumber: number,
  ayahNumber: number,
  label?: string,
): Promise<void> {
  const id = `${surahNumber}-${ayahNumber}`;
  await db.runAsync(
    "INSERT OR IGNORE INTO bookmarks (id, surah_number, ayah_number, label) VALUES (?, ?, ?, ?)",
    id,
    surahNumber,
    ayahNumber,
    label ?? null,
  );
}

export async function removeBookmark(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync("DELETE FROM bookmarks WHERE id = ?", id);
}
