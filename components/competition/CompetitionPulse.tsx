import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { DailyStandingsState } from "@/lib/dailyStandings";
import type { CompetitionState } from "@/lib/competition";
import { c, r, s, t } from "@/lib/theme";

export function CompetitionPulse({
  daily,
  race,
}: {
  daily?: DailyStandingsState | null;
  race?: CompetitionState | null;
}) {
  if (daily) {
    return (
      <View style={styles.row}>
        <PulseChip
          icon="checkmark-circle"
          label={`${daily.hitToday} hit today`}
          tone="success"
        />
        <PulseChip
          icon="people"
          label={`${daily.stillIn} still in`}
          tone="neutral"
        />
        {daily.potCents > 0 ? (
          <PulseChip
            icon="cash"
            label={`$${(daily.potCents / 100).toFixed(0)} pot`}
            tone="gold"
          />
        ) : null}
      </View>
    );
  }

  if (race?.started) {
    const leader = race.entries[0];
    return (
      <View style={styles.row}>
        <PulseChip
          icon="trophy"
          label={
            race.leading
              ? "You're leading"
              : `${leader?.name ?? "1st"} leads`
          }
          tone={race.leading ? "success" : "neutral"}
        />
        <PulseChip
          icon="footsteps"
          label={`${race.total} racing`}
          tone="neutral"
        />
      </View>
    );
  }

  return null;
}

function PulseChip({
  icon,
  label,
  tone,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  tone: "success" | "neutral" | "gold";
}) {
  const colors = {
    success: { bg: c.successDim, fg: c.success, border: c.successMuted },
    neutral: { bg: c.surfaceMuted, fg: c.secondary, border: c.borderSubtle },
    gold: { bg: c.goldDim, fg: c.gold, border: c.goldBorder },
  }[tone];

  return (
    <View
      style={[
        styles.chip,
        { backgroundColor: colors.bg, borderColor: colors.border },
      ]}
    >
      <Ionicons name={icon} size={13} color={colors.fg} />
      <Text style={[styles.chipText, { color: colors.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    width: "100%",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: r.pill,
    borderWidth: 1,
  },
  chipText: {
    ...t.label,
    fontSize: 11,
    fontWeight: "600",
  },
});