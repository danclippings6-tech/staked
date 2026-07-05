import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Challenge } from "@/lib/challenges";
import { dailyScoringMode } from "@/lib/challenges";
import { dailyEliminated, type DailyProgress } from "@/lib/dailyProgress";
import { c, t } from "@/lib/theme";

function StatCol({
  value,
  label,
  tone = "neutral",
}: {
  value: string;
  label: string;
  tone?: "hit" | "missed" | "neutral";
}) {
  return (
    <View style={styles.col}>
      <Text
        style={[
          styles.num,
          tone === "hit" && styles.numHit,
          tone === "missed" && styles.numMissed,
        ]}
      >
        {value}
      </Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

function StatRow({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

export function DailyStreak({
  progress,
  challenge,
}: {
  progress: DailyProgress;
  challenge: Challenge;
}) {
  const mode = dailyScoringMode(challenge);
  const out = dailyEliminated(challenge, progress);

  if (out) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.day}>
          Day {progress.currentDay} of {progress.totalDays}
        </Text>
        <Text style={styles.missedLine}>Out</Text>
      </View>
    );
  }

  const left =
    progress.daysLeft === 0 ? "final" : String(progress.daysLeft);

  return (
    <View style={styles.wrap}>
      <Text style={styles.day}>
        Day {progress.currentDay} of {progress.totalDays}
      </Text>
      {mode === "cumulative" ? (
        <StatRow>
          <StatCol value={String(progress.daysHit)} label="hit" tone="hit" />
          <View style={styles.divider} />
          <StatCol
            value={String(progress.daysMissed)}
            label="missed"
            tone={progress.daysMissed > 0 ? "missed" : "neutral"}
          />
          <View style={styles.divider} />
          <StatCol value={left} label="left" />
        </StatRow>
      ) : (
        <StatRow>
          <StatCol value={left} label="left" />
        </StatRow>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    alignItems: "center",
    gap: 8,
  },
  day: {
    ...t.small,
    color: c.tertiary,
    fontVariant: ["tabular-nums"],
  },
  missedLine: {
    ...t.caption,
    color: c.danger,
    fontVariant: ["tabular-nums"],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: c.borderSubtle,
    marginHorizontal: 20,
  },
  col: {
    alignItems: "center",
    gap: 3,
    minWidth: 48,
  },
  num: {
    fontSize: 24,
    fontWeight: "600",
    color: c.secondary,
    fontVariant: ["tabular-nums"],
  },
  numHit: {
    color: c.success,
  },
  numMissed: {
    color: c.danger,
  },
  label: {
    ...t.label,
    color: c.muted,
  },
});