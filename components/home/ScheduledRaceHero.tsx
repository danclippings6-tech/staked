import { StyleSheet, Text, View } from "react-native";
import type { Challenge } from "@/lib/challenges";
import { formatShortDate, formatStartTime } from "@/lib/challenges";
import { formatRaceDuration } from "@/lib/format";
import { deadlineClock } from "@/lib/mission";
import { c, s, t } from "@/lib/theme";

export function ScheduledRaceHero({
  challenge,
  now = Date.now(),
}: {
  challenge: Challenge;
  todaySteps?: number;
  now?: number;
}) {
  const startsAt = challenge.startsAt ?? now;
  const untilStart = Math.max(0, startsAt - now);
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{deadlineClock(untilStart)}</Text>
      <Text style={styles.label}>until the race starts</Text>

      <View style={styles.pill}>
        <Text style={styles.pillText}>
          {formatStartTime(startsAt)} · ends {formatShortDate(challenge.endsAt)} ·{" "}
          {formatRaceDuration(challenge.endsAt - startsAt)}
        </Text>
      </View>

      <Text style={styles.note}>
        Everyone starts together. Steps count once the clock begins.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    width: "100%",
    gap: s.sm,
  },
  title: {
    ...t.stat,
    color: c.text,
    fontVariant: ["tabular-nums"],
  },
  label: {
    ...t.caption,
    color: c.secondary,
    marginBottom: s.xs,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: "rgba(255,255,255,0.03)",
    marginTop: s.xs,
  },
  pillText: {
    ...t.caption,
    color: c.secondary,

    textAlign: "center",
  },
  note: {
    ...t.small,
    color: c.tertiary,

    textAlign: "center",
    lineHeight: 17,
    paddingHorizontal: s.md,
    marginTop: s.xs,
  },
});