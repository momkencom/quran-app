import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { addBookmark, getAyahs, getSurah, saveReadingProgress, type AyahRecord, type SurahSummary } from "@/db/quran-repository";
import { colors, radius, spacing } from "@/theme/tokens";

export default function SurahReaderScreen() {
  const { number } = useLocalSearchParams<{ number: string }>();
  const surahNumber = Number(number);
  const db = useSQLiteContext();
  const [surah, setSurah] = useState<SurahSummary | null>(null);
  const [ayahs, setAyahs] = useState<AyahRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
          if (active) setSurah(null);
          return;
        }
        const [surahData, ayahData] = await Promise.all([
          getSurah(db, surahNumber),
          getAyahs(db, surahNumber),
        ]);
        if (active) {
          setSurah(surahData);
          setAyahs(ayahData);\n          if (ayahData.length > 0) {\n            void saveReadingProgress(db, surahNumber, 1, ayahData[0].page_number ?? undefined);\n          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [db, surahNumber]);

  return (
    <View style={styles.page}>
      <Stack.Screen options={{ headerShown: true, title: surah?.name_ar ?? "قارئ القرآن", headerBackTitle: "السور" }} />
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : !surah ? (
        <Text style={styles.message}>السورة غير موجودة في حزمة المحتوى المثبتة.</Text>
      ) : ayahs.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.name}>{surah.name_ar}</Text>
          <Text style={styles.message}>بيانات الآيات لهذه السورة غير مثبتة بعد.</Text>
          <Text style={styles.hint}>لن نعرض نصاً قرآنياً قبل التحقق من مصدره وإصداره وسلامة ملفه.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.name}>{surah.name_ar}</Text>
          <Text style={styles.meta}>{surah.ayah_count} آية</Text>
          {ayahs.map((ayah) => (
            <View key={ayah.number} style={styles.ayah}>
              <Text style={styles.ayahText}>{ayah.text_uthmani}</Text>
              <View style={styles.ayahFooter}><Text style={styles.ayahNumber}>{ayah.number}</Text><Pressable accessibilityRole="button" onPress={() => void addBookmark(db, surahNumber, ayah.number, `${surah.name_ar} · الآية ${ayah.number}`)}><Text style={styles.bookmark}>حفظ علامة</Text></Pressable></View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  content: { paddingBottom: spacing.xxl },
  name: { color: colors.primary, fontSize: 26, fontWeight: "800", textAlign: "center", marginBottom: spacing.xs },
  meta: { color: colors.textMuted, fontSize: 13, textAlign: "center", marginBottom: spacing.lg },
  ayah: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  ayahText: { color: colors.text, fontSize: 23, lineHeight: 43, textAlign: "right" },
  ayahFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.sm },
  ayahNumber: { color: colors.primary, fontSize: 12, textAlign: "left" },
  bookmark: { color: colors.primary, fontSize: 12, fontWeight: "700", padding: spacing.xs },
  empty: { marginTop: spacing.xl, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl, alignItems: "center" },
  message: { color: colors.text, textAlign: "center", fontSize: 15, lineHeight: 25 },
  hint: { color: colors.textMuted, textAlign: "center", fontSize: 12, lineHeight: 21, marginTop: spacing.md },
});
