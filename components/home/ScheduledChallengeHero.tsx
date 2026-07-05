import { StyleSheet, Text, View } from "react-native";
import { AnimatedStat } from "@/components/ui/AnimatedStat";
import { ChallengeHeroMeta } from "@/components/challenge/ChallengeHeroMeta";
import { ChallengeHeroShell } from "@/components/challenge/ChallengeHeroShell";
import { ChallengeMetaPill } from "@/components/challenge/ChallengeMetaPill";
import { ChallengeModePillsFromChallenge } from "@/components/challenge/ChallengeModePills";
import type { Challenge } from "@/lib/challenges";
import {
  challengeStartsAt,
  formatShortDate,
  formatStartTime,
} from "@/lib/challenges";
import { challengeAccent } from "@/lib/createAccents";
import { deadlineClock } from "@/lib/mission";
import { c, t } from "@/lib/theme";

export function ScheduledChallengeHero({
  challenge,
  joined,
  potCents: pot,
  statusLine,
  ready = false,
  now = Date.now(),
}: {
  challenge: Challenge;
  joined: number;
  potCents: number;
  statusLine: string;
  ready?: boolean;
  now?: number;
}) {
  const startsAt = challengeStartsAt(challenge) ?? now;
  const untilStart = Math.max(0, startsAt - now);
  const accent = challengeAccent(challenge);
  const isDaily = challenge.format === "daily";

  return (
    <ChallengeHeroShell
      accent={accent}
      ready={ready}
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
      <AnimatedStat
        value={deadlineClock(untilStart)}
        style={[styles.countdown, { color: accent.color }]}
      />
      <Text style={styles.countdownLabel}>
        {isDaily ? "until day 1" : "until the race starts"}
      </Text>

      <ChallengeHeroMeta
        challenge={challenge}
        joined={joined}
        pot={pot}
        leading={<ChallengeMetaPill label={formatStartTime(startsAt)} tone={accent} />}
      />

      <Text style={styles.schedule}>
        {isDaily
          ? `Ends ${formatShortDate(challenge.endsAt)}`
          : `${formatStartTime(startsAt)} · ends ${formatShortDate(challenge.endsAt)}`}
      </Text>

      <View
        style={[
          styles.statusBanner,
          ready
            ? { backgroundColor: accent.dim, borderColor: accent.border }
            : styles.statusBannerPending,
        ]}
      >
        <Text
          style={[
            styles.statusText,
            ready && { color: accent.color },
          ]}
        >
          {statusLine}
        </Text>
      </View>

      <Text style={styles.note}>
        {isDaily
          ? "Day 1 is due when the clock hits zero — not before."
          : "Steps count once the race starts. Everyone begins together."}
      </Text>
    </ChallengeHeroShell>
  );
}

const styles = StyleSheet.create({
  name: {
    ...t.hero,
    fontSize: 24,
    lineHeight: 30,
    color: c.text,
    textAlign: "center",
    letterSpacing: -0.4,
  },
  countdown: {
    fontSize: 48,
    fontWeight: "300",
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  countdownLabel: {
    ...t.caption,
    color: c.secondary,
    marginTop: -4,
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
    marginTop: 2,
  },
  statusBannerPending: {
    backgroundColor: c.surfaceMuted,
    borderColor: c.borderSubtle,
  },
  statusText: {
    ...t.caption,
    color: c.secondary,
    textAlign: "center",
    lineHeight: 18,
  },
  note: {
    ...t.small,
    color: c.muted,
    textAlign: "center",
    lineHeight: 17,
    paddingHorizontal: 8,
  },
});