import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import {
  dayStart,
  nextMondayMs,
  startDayHeadline,
  startDaySubline,
} from "@/lib/dailyProgress";
import type { CreateAccent } from "@/lib/createAccents";
import { c, r, s, t } from "@/lib/theme";

const OPTIONS = (now: number) =>
  [
    { label: "Today", ms: dayStart(now) },
    { label: "Tomorrow", ms: dayStart(now) + 86_400_000 },
    { label: "Next Mon", ms: nextMondayMs(now) },
  ] as const;

export function DailyStartEditor({
  startMs,
  onStartMsChange,
  durationDays,
  accent,
}: {
  startMs: number;
  onStartMsChange: (ms: number) => void;
  durationDays: number | null;
  accent: CreateAccent;
}) {
  const now = Date.now();
  const headline = startDayHeadline(startMs, now);
  const subline = startDaySubline(startMs, durationDays, now);

  function pick(ms: number) {
    void Haptics.selectionAsync();
    onStartMsChange(dayStart(ms));
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Starts</Text>
      <View style={styles.row}>
        {OPTIONS(now).map((opt) => {
          const on = dayStart(startMs) === dayStart(opt.ms);
          return (
            <Pressable
              key={opt.label}
              onPress={() => pick(opt.ms)}
              style={[
                styles.chip,
                on && {
                  borderColor: accent.border,
                  backgroundColor: accent.dim,
                },
              ]}
            >
              <Text
                style={[styles.chipText, on && { color: accent.color }]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.summary}>
        {headline} · {subline}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: s.sm,
  },
  label: {
    ...t.label,
    color: c.tertiary,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: r.pill,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    backgroundColor: c.surface,
  },
  chipText: {
    ...t.caption,
    color: c.tertiary,
    fontWeight: "600",
  },
  summary: {
    ...t.small,
    color: c.muted,
    lineHeight: 18,
  },
});