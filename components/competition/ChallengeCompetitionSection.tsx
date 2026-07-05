import type { Challenge } from "@/lib/challenges";
import { competitionState } from "@/lib/competition";
import type { CompetitorSnapshot } from "@/lib/competitorSnapshots";
import type { DailyProgress } from "@/lib/dailyProgress";
import { dailyStandings } from "@/lib/dailyStandings";
import { podiumForChallenge } from "@/lib/leaderboard";
import type { UserProfile } from "@/lib/profile";
import { ME_ID } from "@/lib/profile";
import { CompetitionPulse } from "./CompetitionPulse";
import { TopThreePodium } from "./TopThreePodium";

export function ChallengeCompetitionSection({
  challenge,
  todaySteps,
  targetSteps,
  dailyProgress,
  competitorSnapshots,
  profiles,
  compact = false,
  now = Date.now(),
}: {
  challenge: Challenge;
  todaySteps: number;
  targetSteps: number;
  dailyProgress?: DailyProgress | null;
  competitorSnapshots?: Record<string, CompetitorSnapshot>;
  profiles?: Record<string, UserProfile>;
  compact?: boolean;
  now?: number;
}) {
  const me = profiles?.[ME_ID];
  const standings =
    challenge.format === "daily" && dailyProgress
      ? dailyStandings(
          challenge,
          todaySteps,
          targetSteps,
          dailyProgress,
          me,
          competitorSnapshots,
        )
      : null;
  const race = competitionState(
    challenge,
    todaySteps,
    true,
    now,
    competitorSnapshots,
  );
  const snap = competitorSnapshots?.[challenge.id];
  const podium = podiumForChallenge(
    challenge,
    standings,
    race,
    snap?.refreshedAt,
    now,
  );

  if (!podium || podium.entries.length === 0) return null;

  return (
    <>
      <CompetitionPulse daily={standings} race={race} />
      <TopThreePodium state={podium} profiles={profiles} compact={compact} />
    </>
  );
}