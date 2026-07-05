import { StyleSheet, Text, View } from "react-native";
import { STAKE_ACCENT, type CreateAccent } from "@/lib/createAccents";
import { c, r, t } from "@/lib/theme";

export type MetaPillTone = CreateAccent | "stake" | "neutral";

export function ChallengeMetaPill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: MetaPillTone;
}) {
  const accent =
    tone === "stake"
      ? STAKE_ACCENT
      : tone === "neutral"
        ? null
        : tone;

  return (
    <View
      style={[
        styles.pill,
        accent
          ? { backgroundColor: accent.dim, borderColor: accent.border }
          : styles.pillNeutral,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: accent ? accent.color : c.tertiary },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: r.pill,
    borderWidth: 1,
  },
  pillNeutral: {
    backgroundColor: c.surfaceMuted,
    borderColor: c.borderSubtle,
  },
  text: {
    ...t.caption,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
});