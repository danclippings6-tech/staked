import { useEffect, useRef } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { chartSteps } from "@/lib/format";
import type { ChallengeStepDay } from "@/lib/stepHistory";
import { c, r, s, t } from "@/lib/theme";

const BAR_AREA = 118;
const BAR_MIN = 10;
const BAR_WIDTH = 46;
const BAR_GAP = 8;
const FIT_WIDTH_DAYS = 7;

export function DailyStepChart({
  days,
  target,
  sourceLabel,
}: {
  days: ChallengeStepDay[];
  target: number;
  sourceLabel?: string | null;
}) {
  const scrollRef = useRef<ScrollView>(null);
  const scrollable = days.length > FIT_WIDTH_DAYS;

  useEffect(() => {
    if (!scrollable) return;
    const id = requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: false });
    });
    return () => cancelAnimationFrame(id);
  }, [scrollable, days.length, days[days.length - 1]?.date]);

  if (days.length === 0) return null;

  const peak = Math.max(target, ...days.map((d) => d.steps), 1);
  const goalPct = target / peak;

  const columns = days.map((day) => {
    const heightPct = day.hasData
      ? Math.max((day.steps / peak) * 100, day.steps > 0 ? BAR_MIN : 0)
      : 0;
    const tone = dayTone(day);
    return (
      <View
        key={day.date}
        style={[styles.barCol, scrollable ? styles.barColFixed : styles.barColFlex]}
      >
        <Text
          style={[styles.stepCount, tone.text]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {day.hasData ? chartSteps(day.steps) : "—"}
        </Text>

        <View style={[styles.barArea, { height: BAR_AREA }]}>
          <View
            style={[styles.goalLine, { bottom: `${goalPct * 100}%` }]}
            pointerEvents="none"
          />
          <View
            style={[styles.bar, { height: `${heightPct}%` }, tone.bar]}
          />
        </View>

        <Text
          style={[styles.dayLabel, day.isToday && styles.dayLabelToday]}
          numberOfLines={1}
        >
          {day.weekdayShort}
        </Text>
        {scrollable ? (
          <Text style={styles.dayDate} numberOfLines={1}>
            {day.date.slice(5).replace("-", "/")}
          </Text>
        ) : null}
      </View>
    );
  });

  return (
    <View style={styles.wrap}>
      {scrollable ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={BAR_WIDTH + BAR_GAP}
          contentContainerStyle={styles.scrollContent}
          directionalLockEnabled
        >
          <View style={styles.columnsRow}>{columns}</View>
        </ScrollView>
      ) : (
        <View style={styles.columnsRow}>{columns}</View>
      )}

      {scrollable ? (
        <Text style={styles.swipeHint}>Swipe for earlier days</Text>
      ) : null}

      {sourceLabel ? (
        <Text style={styles.footnote}>{sourceLabel}</Text>
      ) : null}
    </View>
  );
}

function dayTone(day: ChallengeStepDay) {
  if (!day.hasData) {
    return { bar: styles.barNoData, text: styles.stepEmpty };
  }
  if (day.hit) {
    return { bar: styles.barHit, text: styles.stepHit };
  }
  if (day.isToday) {
    return { bar: styles.barToday, text: styles.stepToday };
  }
  if (day.steps > 0) {
    return { bar: styles.barMissed, text: styles.stepMissed };
  }
  return { bar: styles.barEmpty, text: styles.stepEmpty };
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    gap: s.sm,
  },
  scrollContent: {
    paddingHorizontal: 2,
  },
  columnsRow: {
    flexDirection: "row",
    gap: BAR_GAP,
    alignItems: "flex-end",
  },
  barCol: {
    alignItems: "center",
    gap: 4,
  },
  barColFlex: {
    flex: 1,
    minWidth: 0,
  },
  barColFixed: {
    width: BAR_WIDTH,
  },
  stepCount: {
    ...t.caption,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.2,
    width: "100%",
    textAlign: "center",
  },
  stepHit: {
    color: c.success,
  },
  stepToday: {
    color: c.text,
  },
  stepMissed: {
    color: c.danger,
  },
  stepEmpty: {
    color: c.muted,
  },
  barArea: {
    width: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
    position: "relative",
  },
  goalLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(74, 222, 128, 0.35)",
    borderRadius: 1,
  },
  bar: {
    width: "100%",
    maxWidth: 34,
    borderRadius: r.sm,
    minHeight: 0,
  },
  barHit: {
    backgroundColor: c.success,
    opacity: 0.9,
  },
  barMissed: {
    backgroundColor: "rgba(248, 113, 113, 0.5)",
  },
  barToday: {
    backgroundColor: c.progress,
  },
  barEmpty: {
    backgroundColor: c.progressTrack,
  },
  barNoData: {
    backgroundColor: c.progressTrack,
    opacity: 0.45,
  },
  dayLabel: {
    ...t.label,
    color: c.secondary,
  },
  dayLabelToday: {
    color: c.text,
    fontWeight: "700",
  },
  dayDate: {
    ...t.label,
    color: c.muted,
    fontSize: 11,
  },
  swipeHint: {
    ...t.label,
    color: c.muted,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  footnote: {
    ...t.small,
    color: c.muted,
    textAlign: "center",
  },
});