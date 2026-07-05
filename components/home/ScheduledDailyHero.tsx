import { StyleSheet, Text, View } from "react-native";
import type { Challenge } from "@/lib/challenges";
import { formatShortDate, formatStartTime } from "@/lib/challenges";
import { steps } from "@/lib/format";
import { deadlineClock } from "@/lib/mission";
import { c, s, t } from "@/lib/theme";

export function ScheduledDailyHero({
  challenge,
  now = Date.now(),
}: {
  challenge: Challenge;
  now?: number;
}) {
  const startsAt = challenge.startedAt ?? challenge.startsAt ?? now;
  const untilStart = Math.max(0, startsAt - now);
  const target = challenge.dailyTarget ?? 10_000;
  const days = challenge.durationDays ?? 7;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{deadlineClock(untilStart)}</Text>
      <Text style={styles.label}>until Day 1</Text>

      <View style={styles.pill}>
        <Text style={styles.pillText}>
          {formatStartTime(startsAt)} · {steps(target)} each day · {days} days · ends{" "}
          {formatShortDate(challenge.endsAt)}
        </Text>
      </View>

      <Text style={styles.note}>
        Today does not count. Your first target is due when the challenge starts.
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