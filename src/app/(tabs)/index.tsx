import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";
import { colors, radius, spacing } from "@/theme/tokens";

type Progress = { surah_number: number; ayah_number: number } | null;

export default function HomeScreen() {
  const db = useSQLiteContext();
  const [progress, setProgress] = useState<Progress>(null);

  useEffect(() => {
    let active = true;
    db.getFirstAsync<NonNullable<Progress>>(
      "SELECT surah_number, ayah_number FROM reading_progress WHERE id = 1",
    ).then((value) => {
      if (active) setProgress(value ?? null);
    }).catch(() => {
      if (active) setProgress(null);
    });
    return () => { active = false; };
  }, [db]);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>السَّلَامُ عَلَيْكُمْ</Text>
        <Text style={styles.title}>المصحف الشريف</Text>
        <Text style={styles.subtitle}>رفيقك للقراءة والتدبّر في كل وقت</Text>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroKicker}>وِرْدُكَ الْيَوْمِيّ</Text>
        <Text style={styles.heroTitle}>ابدأ رحلتك مع القرآن</Text>
        <Text style={styles.heroBody}>اقرأ القرآن الكريم في أي وقت، حتى دون اتصال بالإنترنت.</Text>
        <View style={styles.heroPill}>
          <Text style={styles.heroPillText}>المصحف متاح دون إنترنت</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>متابعة القراءة</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{progress ? "آخر موضع قراءة محفوظ" : "لم تبدأ القراءة بعد"}</Text>
        <Text style={styles.cardBody}>
          {progress
            ? `السورة رقم ${progress.surah_number} · الآية ${progress.ayah_number}`
            : "سيُحفظ موضعك تلقائياً عند بدء القراءة."}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>محتويات التطبيق</Text>
      <View style={styles.grid}>
        <View style={styles.tile}><Text style={styles.tileTitle}>القرآن الكريم</Text><Text style={styles.tileBody}>قراءة وفهرس السور</Text></View>
        <View style={styles.tile}><Text style={styles.tileTitle}>علامات القراءة</Text><Text style={styles.tileBody}>احفظ مواضعك المفضلة</Text></View>
        <View style={styles.tile}><Text style={styles.tileTitle}>التلاوات</Text><Text style={styles.tileBody}>تنزيل للاستماع دون اتصال</Text></View>
        <View style={styles.tile}><Text style={styles.tileTitle}>الختمة</Text><Text style={styles.tileBody}>متابعة إنجازك اليومي</Text></View>
      </View>
      <Text style={styles.note}>سيتم تفعيل القارئ بعد إضافة حزمة نص القرآن المعتمدة والتحقق منها.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  header: { marginBottom: spacing.lg },
  eyebrow: { color: colors.primary, fontSize: 13, fontWeight: "700", textAlign: "right" },
  title: { color: colors.text, fontSize: 30, fontWeight: "800", textAlign: "right", marginTop: 6 },
  subtitle: { color: colors.textMuted, fontSize: 14, textAlign: "right", marginTop: 6 },
  hero: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.xl },
  heroKicker: { color: "#D8C18E", fontSize: 13, textAlign: "right", fontWeight: "700" },
  heroTitle: { color: "#FFFFFF", fontSize: 23, fontWeight: "800", textAlign: "right", marginTop: spacing.md },
  heroBody: { color: "#E5EEE9", fontSize: 14, lineHeight: 23, textAlign: "right", marginTop: spacing.sm },
  heroPill: { alignSelf: "flex-end", backgroundColor: "#FFFFFF1C", borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7, marginTop: spacing.lg },
  heroPillText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "800", textAlign: "right", marginBottom: spacing.sm, marginTop: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, marginBottom: spacing.lg },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: "700", textAlign: "right" },
  cardBody: { color: colors.textMuted, fontSize: 13, textAlign: "right", marginTop: 7 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  tile: { width: "48%", minHeight: 92, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, justifyContent: "center" },
  tileTitle: { color: colors.primary, fontWeight: "800", textAlign: "right", fontSize: 14 },
  tileBody: { color: colors.textMuted, textAlign: "right", fontSize: 12, marginTop: 6 },
  note: { color: colors.textMuted, fontSize: 12, lineHeight: 20, textAlign: "right", marginTop: spacing.lg },
});