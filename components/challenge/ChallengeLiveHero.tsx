import { StyleSheet, Text, View } from "react-native";
import { AnimatedStat } from "@/components/ui/AnimatedStat";
import { ChallengeHeroMeta } from "@/components/challenge/ChallengeHeroMeta";
import { ChallengeHeroShell } from "@/components/challenge/ChallengeHeroShell";
import { ChallengeModePillsFromChallenge } from "@/components/challenge/ChallengeModePills";
import type { Challenge } from "@/lib/challenges";
import {
  challengeSchedule,
  formatShortDate,
} from "@/lib/challenges";
import { challengeAccent } from "@/lib/createAccents";
import { c, t } from "@/lib/theme";

export function ChallengeLiveHero({
  challenge,
  joined,
  heroValue,
  heroLabel,
  footer,
  now = Date.now(),
}: {
  challenge: Challenge;
  joined: number;
  heroValue: string;
  heroLabel: string;
  footer?: string;
  now?: number;
}) {
  const accent = challengeAccent(challenge);

  return (
    <ChallengeHeroShell
      accent={accent}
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
      <View style={styles.heroBlock}>
        <AnimatedStat value={heroValue} style={[styles.heroValue, { color: accent.color }]} />
        <Text style={styles.heroLabel}>{heroLabel}</Text>
      </View>

      <ChallengeHeroMeta challenge={challenge} joined={joined} />

      <Text style={styles.schedule}>{challengeSchedule(challenge, now)}</Text>
      <Text style={styles.ends}>Ends {formatShortDate(challenge.endsAt)}</Text>

      {footer ? (
        <View
          style={[
            styles.footerBanner,
            { backgroundColor: accent.dim, borderColor: accent.border },
          ]}
        >
          <Text style={[styles.footerText, { color: accent.color }]}>{footer}</Text>
        </View>
      ) : null}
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
  heroBlock: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 2,
  },
  heroValue: {
    fontSize: 48,
    fontWeight: "300",
    letterSpacing: -2.2,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  heroLabel: {
    ...t.small,
    color: c.tertiary,
    letterSpacing: 0.2,
  },
  schedule: {
    ...t.caption,
    color: c.muted,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  ends: {
    ...t.small,
    color: c.muted,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  footerBanner: {
    width: "100%",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 2,
  },
  footerText: {
    ...t.caption,
    textAlign: "center",
    lineHeight: 18,
  },
});