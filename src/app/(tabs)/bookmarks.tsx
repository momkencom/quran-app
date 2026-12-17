import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { Link } from "expo-router";
import { listBookmarks, removeBookmark, type BookmarkRecord } from "@/db/quran-repository";
import { colors, radius, spacing } from "@/theme/tokens";

export default function BookmarksScreen() {
  const db = useSQLiteContext();
  const [items, setItems] = useState<BookmarkRecord[]>([]);
  const refresh = useCallback(async () => setItems(await listBookmarks(db)), [db]);
  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <View style={styles.page}>
      <Text style={styles.title}>علامات القراءة</Text>
      {items.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>لا توجد علامات محفوظة</Text>
          <Text style={styles.body}>أضف علامة من صفحة القراءة لتعود إلى موضعك لاحقاً. تُحفظ العلامات على جهازك.</Text>
        </View>
      ) : (
        <FlatList data={items} keyExtractor={(item) => item.id} contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Link href={{ pathname: "/surah/[number]", params: { number: String(item.surah_number), ayah: String(item.ayah_number) } }} style={styles.link}>
                <Text style={styles.cardTitle}>{item.label ?? `السورة ${item.surah_number} · الآية ${item.ayah_number}`}</Text>
                <Text style={styles.body}>الانتقال إلى موضع العلامة</Text>
              </Link>
              <Pressable accessibilityRole="button" accessibilityLabel="حذف العلامة" onPress={async () => { await removeBookmark(db, item.id); await refresh(); }}>
                <Text style={styles.remove}>حذف</Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, paddingTop: spacing.xl },
  title: { color: colors.text, fontSize: 26, fontWeight: "800", textAlign: "right", marginBottom: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderColor: colors.border, borderWidth: 1, padding: spacing.lg },
  cardTitle: { color: colors.primary, fontSize: 16, fontWeight: "800", textAlign: "right" },
  body: { color: colors.textMuted, fontSize: 13, lineHeight: 22, textAlign: "right", marginTop: 5 },
  list: { paddingBottom: spacing.xxl },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  link: { flex: 1 },
  remove: { color: colors.primary, fontWeight: "700", padding: spacing.sm },
});
