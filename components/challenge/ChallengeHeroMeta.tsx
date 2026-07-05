import type { ReactNode } from "react";
import { ChallengeMetaPill } from "@/components/challenge/ChallengeMetaPill";
import type { Challenge } from "@/lib/challenges";
import { potCents } from "@/lib/challenges";
import { challengeAccent } from "@/lib/createAccents";
import { money, steps } from "@/lib/format";
import { StyleSheet, View } from "react-native";

export function ChallengeHeroMeta({
  challenge,
  joined,
  pot,
  leading,
}: {
  challenge: Challenge;
  joined: number;
  pot?: number;
  leading?: ReactNode;
}) {
  const accent = challengeAccent(challenge);
  const totalPot = pot ?? potCents(challenge);
  const isDaily = challenge.format === "daily";

  return (
    <View style={styles.row}>
      {leading}
      {isDaily && challenge.dailyTarget ? (
        <ChallengeMetaPill
          label={`${steps(challenge.dailyTarget)}/day`}
          tone={accent}
        />
      ) : null}
      {isDaily && challenge.durationDays ? (
        <ChallengeMetaPill label={`${challenge.durationDays} days`} tone={accent} />
      ) : null}
      <ChallengeMetaPill
        label={joined <= 1 ? "Solo" : `${joined} in`}
        tone={joined > 1 ? accent : "neutral"}
      />
      {challenge.stakeCents > 0 ? (
        <ChallengeMetaPill label={money(challenge.stakeCents)} tone="stake" />
      ) : (
        <ChallengeMetaPill label="Free" tone="neutral" />
      )}
      {totalPot > challenge.stakeCents ? (
        <ChallengeMetaPill label={`${money(totalPot)} pot`} tone="stake" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "center",
    paddingTop: 2,
  },
});