import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { Link } from "expo-router";
import { listSurahs, type SurahSummary } from "@/db/quran-repository";
import { colors, radius, spacing } from "@/theme/tokens";

export default function SurahsScreen() {
  const db = useSQLiteContext();
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSurahs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSurahs(await listSurahs(db));
    } catch {
      setError("تعذّر تحميل فهرس السور. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    void loadSurahs();
  }, [loadSurahs]);

  const filtered = surahs.filter((surah) =>
    surah.name_ar.includes(query.trim()) ||
    String(surah.number).includes(query.trim()),
  );

  return (
    <View style={styles.page}>
      <Text style={styles.title}>فهرس السور</Text>
      <Text style={styles.subtitle}>تصفّح سور القرآن الكريم وابحث بالاسم أو الرقم.</Text>\n      <Link href="/search" style={styles.searchLink}>البحث في آيات القرآن ←</Link>
      <TextInput
        accessibilityLabel="البحث في السور"
        placeholder="ابحث عن سورة..."
        placeholderTextColor={colors.textMuted}
        value={query}
        onChangeText={setQuery}
        textAlign="right"
        style={styles.search}
        returnKeyType="search"
      />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.muted}>جارٍ تحميل الفهرس...</Text>
        </View>
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.cardTitle}>{error}</Text>
          <Text onPress={() => void loadSurahs()} style={styles.retry}>إعادة المحاولة</Text>
        </View>
      ) : surahs.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>۞</Text>
          <Text style={styles.cardTitle}>فهرس المصحف غير مثبت بعد</Text>
          <Text style={styles.body}>
            جهّزنا قاعدة البيانات لاستقبال بيانات السور والآيات محلياً. ستظهر السور هنا بعد تثبيت حزمة المحتوى الموثّقة.
          </Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.muted}>لا توجد نتائج مطابقة.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.number)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Link href={{ pathname: "/surah/[number]", params: { number: String(item.number) } }} asChild>
              <Text style={styles.row}>
                <Text style={styles.number}>{item.number}</Text>
                <Text style={styles.surahName}>{item.name_ar}</Text>
                <Text style={styles.count}>{item.ayah_count} آية</Text>
              </Text>
            </Link>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, paddingTop: spacing.xl },
  title: { color: colors.text, fontSize: 26, fontWeight: "800", textAlign: "right" },
  subtitle: { color: colors.textMuted, fontSize: 13, textAlign: "right", marginTop: 6, marginBottom: spacing.md },
  searchLink: { color: colors.primary, fontSize: 14, fontWeight: "700", textAlign: "right", marginBottom: spacing.md },\n  search: { backgroundColor: colors.surface, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  list: { paddingBottom: spacing.xxl },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, color: colors.text },
  number: { color: colors.primary, fontWeight: "800", width: 34, textAlign: "center" },
  surahName: { color: colors.text, fontSize: 17, fontWeight: "700", flex: 1, textAlign: "right" },
  count: { color: colors.textMuted, fontSize: 12, marginLeft: spacing.sm },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm },
  empty: { marginTop: spacing.xl, alignItems: "center", backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.lg, padding: spacing.xl },
  emptyIcon: { fontSize: 38, color: colors.primary, marginBottom: spacing.md },
  cardTitle: { color: colors.text, fontSize: 17, fontWeight: "800", textAlign: "center" },
  body: { color: colors.textMuted, fontSize: 13, lineHeight: 23, textAlign: "center", marginTop: spacing.sm },
  muted: { color: colors.textMuted, fontSize: 13 },
  retry: { color: colors.primary, fontWeight: "700", marginTop: spacing.md },
});
