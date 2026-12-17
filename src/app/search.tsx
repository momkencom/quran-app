import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { Link, Stack } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { searchAyahs, type AyahRecord } from "@/db/quran-repository";
import { colors, radius, spacing } from "@/theme/tokens";

export default function SearchScreen() {
  const db = useSQLiteContext();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AyahRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const term = query.trim();
    if (term.length < 2) { setResults([]); setLoading(false); return; }
    setLoading(true);
    const timer = setTimeout(() => {
      void searchAyahs(db, term).then((rows) => {
        if (active) setResults(rows);
      }).catch(() => {
        if (active) setResults([]);
      }).finally(() => {
        if (active) setLoading(false);
      });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [db, query]);

  return (
    <View style={styles.page}>
      <Stack.Screen options={{ title: "البحث في القرآن", headerShown: true }} />
      <Text style={styles.title}>البحث في القرآن</Text>
      <TextInput
        accessibilityLabel="البحث في آيات القرآن"
        placeholder="اكتب كلمة أو عبارة للبحث..."
        placeholderTextColor={colors.textMuted}
        value={query}
        onChangeText={setQuery}
        textAlign="right"
        style={styles.input}
      />
      {loading ? <ActivityIndicator color={colors.primary} /> : query.trim().length < 2 ? (
        <Text style={styles.hint}>أدخل حرفين على الأقل لبدء البحث في النص المثبت على جهازك.</Text>
      ) : results.length === 0 ? (
        <Text style={styles.hint}>لا توجد نتائج. تأكد من تثبيت حزمة نص القرآن.</Text>
      ) : (
        <FlatList data={results} keyExtractor={(item) => `${item.surah_number}-${item.number}`} contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Link href={{ pathname: "/surah/[number]", params: { number: String(item.surah_number), ayah: String(item.number) } }} style={styles.result}>
              <Text style={styles.meta}>السورة {item.surah_number} · الآية {item.number}</Text>
              <Text style={styles.ayah}>{item.text_uthmani}</Text>
            </Link>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { color: colors.text, fontSize: 24, fontWeight: "800", textAlign: "right", marginBottom: spacing.md },
  input: { backgroundColor: colors.surface, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  hint: { color: colors.textMuted, fontSize: 13, textAlign: "center", lineHeight: 22, marginTop: spacing.lg },
  list: { paddingBottom: spacing.xxl },
  result: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  meta: { color: colors.primary, fontSize: 12, fontWeight: "700", textAlign: "right" },
  ayah: { color: colors.text, fontSize: 20, lineHeight: 36, textAlign: "right", marginTop: spacing.sm },
});
