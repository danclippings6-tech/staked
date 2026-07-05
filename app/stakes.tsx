import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { c, s, t } from "@/lib/theme";

export default function StakesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const challenges = useStore((st) => st.challenges);

  const locked = challenges
    .filter((c) => c.status === "live")
    .reduce((sum, ch) => sum + ch.stakeCents, 0);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12, paddingBottom: insets.bottom }]}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Ionicons name="chevron-back" size={22} color={c.secondary} />
      </Pressable>

      <Text style={styles.title}>Wallet</Text>

      <View style={styles.block}>
        <Text style={styles.label}>LOCKED IN CHALLENGES</Text>
        <Text style={styles.big}>{money(locked)}</Text>
      </View>

      {challenges
        .filter((ch) => ch.status === "live")
        .map((ch) => (
          <View key={ch.id} style={styles.row}>
            <Text style={styles.rowName}>{ch.name}</Text>
            <Text style={styles.rowAmt}>{money(ch.stakeCents)}</Text>
          </View>
        ))}

      <Text style={styles.note}>
        Stakes lock when you join. Payouts release after steps are verified.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: c.bg,
    paddingHorizontal: s.lg,
    gap: s.lg,
  },
  title: {
    ...t.hero,
    color: c.text,
    fontSize: 26,
    marginTop: s.lg,
  },
  block: {
    paddingTop: s.lg,
    borderTopWidth: 1,
    borderTopColor: c.border,
    gap: 6,
  },
  label: {
    ...t.label,
    color: c.tertiary,
  },
  big: {
    fontSize: 40,
    fontWeight: "300",
    color: c.text,
    letterSpacing: -1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: s.sm,
  },
  rowName: {
    ...t.small,
    color: c.secondary,
  },
  rowAmt: {
    ...t.caption,
    color: c.text,
  },
  note: {
    ...t.small,
    color: c.tertiary,
    lineHeight: 20,
    marginTop: s.md,
  },
});