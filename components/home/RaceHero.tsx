import { StyleSheet, Text, View } from "react-native";
import { ChallengeHeroMeta } from "@/components/challenge/ChallengeHeroMeta";
import { ChallengeHeroShell } from "@/components/challenge/ChallengeHeroShell";
import { ChallengeModePillsFromChallenge } from "@/components/challenge/ChallengeModePills";
import { AnimatedStat } from "@/components/ui/AnimatedStat";
import type { Challenge } from "@/lib/challenges";
import { formatShortDate } from "@/lib/challenges";
import { ChallengeCompetitionSection } from "@/components/competition/ChallengeCompetitionSection";
import { CompetitionBoard } from "@/components/competition/CompetitionBoard";
import { RosterBoard } from "@/components/competition/RosterBoard";
import { competitionState } from "@/lib/competition";
import type { CompetitorSnapshot } from "@/lib/competitorSnapshots";
import type { UserProfile } from "@/lib/profile";
import { challengeAccent } from "@/lib/createAccents";
import { money, steps } from "@/lib/format";
import { deadlineClock, type Mission } from "@/lib/mission";
import { stepsBeforeStartNote } from "@/lib/stepScoring";
import { c, s, t } from "@/lib/theme";

export function RaceHero({
  mission,
  challenge,
  competitorSnapshots,
  profiles,
  now = Date.now(),
}: {
  mission: Mission;
  challenge: Challenge;
  competitorSnapshots?: Record<string, CompetitorSnapshot>;
  profiles?: Record<string, UserProfile>;
  now?: number;
}) {
  const state = competitionState(
    challenge,
    mission.todaySteps,
    true,
    now,
    competitorSnapshots,
  );
  const accent = challengeAccent(challenge);

  if (!state) {
    return null;
  }

  const joined = state.total;
  const rival = state.topRival;
  const status = !state.started
    ? "Everyone starts together"
    : state.leading
      ? `Leading by ${steps(state.leadBy)}`
      : `${steps(state.leadBy)} behind ${rival?.name ?? "1st"}`;
  const fairNote = stepsBeforeStartNote(challenge, mission.todaySteps);
  const leading = state.started && state.leading;

  return (
    <View style={styles.wrap}>
      <ChallengeHeroShell
        accent={accent}
        ready={leading}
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
          value={steps(state.yourSteps)}
          style={[styles.stat, { color: accent.color }]}
        />
        <Text style={styles.statLabel}>steps since start</Text>

        <ChallengeHeroMeta
          challenge={challenge}
          joined={joined}
          pot={state.potCents}
        />

        <Text style={styles.schedule}>
          {deadlineClock(mission.deadlineMs)} left · ends{" "}
          {formatShortDate(challenge.endsAt)}
        </Text>

        {fairNote ? <Text style={styles.fairNote}>{fairNote}</Text> : null}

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
            {status}
          </Text>
        </View>
      </ChallengeHeroShell>

      {state.started ? (
        <ChallengeCompetitionSection
          challenge={challenge}
          todaySteps={mission.todaySteps}
          targetSteps={0}
          competitorSnapshots={competitorSnapshots}
          profiles={profiles}
          compact
          now={now}
        />
      ) : null}

      <View style={styles.roster}>
        <RosterBoard state={state} compact />
      </View>

      {state.started && state.total > 2 ? (
        <CompetitionBoard state={state} compact />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    gap: s.md,
  },
  name: {
    ...t.hero,
    fontSize: 24,
    lineHeight: 30,
    color: c.text,
    textAlign: "center",
    letterSpacing: -0.4,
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
    marginTop: -4,
  },
  schedule: {
    ...t.small,
    color: c.muted,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  fairNote: {
    ...t.small,
    color: c.muted,
    textAlign: "center",
    paddingHorizontal: s.sm,
  },
  statusBanner: {
    width: "100%",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 2,
  },
  statusText: {
    ...t.caption,
    textAlign: "center",
    lineHeight: 18,
  },
  roster: {
    width: "100%",
  },
});