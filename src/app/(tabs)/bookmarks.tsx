import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/theme/tokens";

export default function BookmarksScreen() {
  return (
    <View style={styles.page}>
      <Text style={styles.title}>علامات القراءة</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>لا توجد علامات محفوظة</Text>
        <Text style={styles.body}>ستظهر هنا الآيات والمواضع التي تحفظها أثناء القراءة، وستبقى متاحة دون إنترنت.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, paddingTop: spacing.xl },
  title: { color: colors.text, fontSize: 26, fontWeight: "800", textAlign: "right", marginBottom: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderColor: colors.border, borderWidth: 1, padding: spacing.lg },
  cardTitle: { color: colors.primary, fontSize: 17, fontWeight: "800", textAlign: "right" },
  body: { color: colors.textMuted, fontSize: 14, lineHeight: 24, textAlign: "right", marginTop: spacing.sm },
});