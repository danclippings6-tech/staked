import { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { ChallengeHeroMeta } from "@/components/challenge/ChallengeHeroMeta";
import { ChallengeHeroShell } from "@/components/challenge/ChallengeHeroShell";
import { ChallengeModePillsFromChallenge } from "@/components/challenge/ChallengeModePills";
import { AnimatedStat } from "@/components/ui/AnimatedStat";
import type { Challenge } from "@/lib/challenges";
import { formatShortDate } from "@/lib/challenges";
import { challengeAccent } from "@/lib/createAccents";
import { dailyEliminated, type DailyProgress } from "@/lib/dailyProgress";
import { stepsFull } from "@/lib/format";
import { DailyStreak } from "./DailyStreak";
import {
  closingStatusLine,
  hitTargetToday,
  nearTargetToday,
  progress,
  projectedSteps,
  remaining,
  stepHeroChip,
  todayStatusLine,
  type Mission,
} from "@/lib/mission";
import { ProgressBar } from "./ProgressBar";
import { c, s, t } from "@/lib/theme";

export function TodayHero({
  mission,
  challenge,
  dailyProgress,
  onPress,
}: {
  mission: Mission;
  challenge?: Challenge;
  dailyProgress?: DailyProgress | null;
  onPress?: () => void;
}) {
  const done = hitTargetToday(mission);
  const closing = !done && nearTargetToday(mission);
  const pct = progress(mission);
  const onPace = done || projectedSteps(mission) >= mission.targetSteps;
  const left = remaining(mission);
  const eliminated =
    challenge != null &&
    dailyProgress != null &&
    dailyEliminated(challenge, dailyProgress);
  const chip = eliminated ? null : stepHeroChip(mission);
  const celebrate = useRef(new Animated.Value(1)).current;
  const wasDone = useRef(done);

  const accent = challenge ? challengeAccent(challenge) : null;
  const joined = 1 + (challenge?.participants?.length ?? 0);
  const statusLine = done
    ? todayStatusLine(mission)
    : closing
      ? closingStatusLine(mission)
      : todayStatusLine(mission);

  useEffect(() => {
    if (done && !wasDone.current) {
      Animated.sequence([
        Animated.spring(celebrate, {
          toValue: 1.04,
          friction: 4,
          tension: 120,
          useNativeDriver: true,
        }),
        Animated.spring(celebrate, {
          toValue: 1,
          friction: 5,
          tension: 80,
          useNativeDriver: true,
        }),
      ]).start();
    }
    wasDone.current = done;
  }, [done, celebrate]);

  if (!challenge || !accent) {
    return (
      <View style={styles.fallback}>
        <AnimatedStat value={stepsFull(mission.todaySteps)} style={styles.fallbackStat} />
        <Text style={styles.fallbackLabel}>steps today</Text>
      </View>
    );
  }

  const body = (
    <ChallengeHeroShell
      accent={accent}
      ready={done}
      banner={
        <>
          <ChallengeModePillsFromChallenge
            challenge={challenge}
            accent={accent}
            ruleAccent={accent}
          />
          <Text style={styles.name} numberOfLines={2}>
            {challenge.name}
          </Text>
        </>
      }
    >
      {chip ? (
        <View
          style={[
            styles.chip,
            { backgroundColor: accent.dim, borderColor: accent.border },
          ]}
        >
          <Text style={[styles.chipText, { color: accent.color }]}>
            {chip.label}
          </Text>
        </View>
      ) : null}

      <Animated.View
        style={[styles.statBlock, { transform: [{ scale: celebrate }] }]}
      >
        <AnimatedStat
          value={closing ? stepsFull(left) : stepsFull(mission.todaySteps)}
          style={[styles.stat, { color: accent.color }]}
        />
        <Text style={styles.statLabel}>
          {done ? "steps today" : closing ? "to go" : "steps today"}
        </Text>
        {closing ? (
          <Text style={styles.statWalked}>
            {stepsFull(mission.todaySteps)} walked
          </Text>
        ) : null}
      </Animated.View>

      <ChallengeHeroMeta challenge={challenge} joined={joined} />

      <Text style={styles.schedule}>Ends {formatShortDate(challenge.endsAt)}</Text>

      {!done ? (
        <ProgressBar
          progress={pct}
          projected={projectedSteps(mission) / mission.targetSteps}
          success={closing}
          onPace={onPace && !closing}
          closing={closing}
          accent={accent}
        />
      ) : null}

      <View
        style={[
          styles.statusBanner,
          {
            backgroundColor: accent.dim,
            borderColor: accent.border,
          },
        ]}
      >
        <Text style={[styles.statusText, { color: accent.color }]}>
          {statusLine}
        </Text>
      </View>

      {dailyProgress ? (
        <View style={styles.runRow}>
          <DailyStreak progress={dailyProgress} challenge={challenge} />
        </View>
      ) : null}

      {onPress ? (
        <Text style={styles.tapHint}>Tap for challenge details</Text>
      ) : null}
    </ChallengeHeroShell>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        {body}
      </Pressable>
    );
  }

  return body;
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.96,
    transform: [{ scale: 0.995 }],
  },
  fallback: {
    alignItems: "center",
    width: "100%",
    paddingVertical: s.lg,
  },
  fallbackStat: {
    ...t.stat,
    color: c.text,
    fontVariant: ["tabular-nums"],
  },
  fallbackLabel: {
    ...t.caption,
    color: c.secondary,
  },
  name: {
    ...t.hero,
    fontSize: 24,
    lineHeight: 30,
    color: c.text,
    textAlign: "center",
    letterSpacing: -0.4,
  },
  chip: {
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 100,
    borderWidth: 1,
  },
  chipText: {
    ...t.label,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  statBlock: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 2,
    width: "100%",
  },
  stat: {
    fontSize: 48,
    fontWeight: "300",
    letterSpacing: -2.2,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  statLabel: {
    ...t.small,
    color: c.tertiary,
    letterSpacing: 0.2,
  },
  statWalked: {
    ...t.small,
    color: c.muted,
    marginTop: 2,
  },
  schedule: {
    ...t.small,
    color: c.muted,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  statusBanner: {
    width: "100%",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    ...t.caption,
    textAlign: "center",
    lineHeight: 18,
    fontVariant: ["tabular-nums"],
  },
  runRow: {
    width: "100%",
    paddingTop: 4,
  },
  tapHint: {
    ...t.label,
    color: c.muted,
    textAlign: "center",
    opacity: 0.7,
  },
});