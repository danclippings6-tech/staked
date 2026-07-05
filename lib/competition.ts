import type { Challenge } from "./challenges";
import { challengePhase } from "./challenges";
import {
  snapshotForMember,
  type CompetitorSnapshot,
} from "./competitorSnapshots";
import { steps as fmtSteps } from "./format";
import { memberStepsInChallenge } from "./stepScoring";
import { CURRENT_USER } from "./user";

export interface Rival {
  name: string;
  steps: number;
}

export interface RaceStanding {
  rank: number;
  total: number;
  leading: boolean;
  leadBy: number;
  topRival?: string;
}

const RIVALS: Record<string, Rival[]> = {
  sprint: [
    { name: "Pat", steps: 5240 },
    { name: "Sebastian", steps: 4100 },
  ],
};

export function rivalsFor(challengeId: string): Rival[] {
  return RIVALS[challengeId] ?? [];
}

export function raceStanding(
  ch: Challenge,
  yourSteps: number,
  now = Date.now(),
): RaceStanding | null {
  if (challengePhase(ch, now) !== "live") return null;
  const live = competitionState(ch, yourSteps, true, now);
  if (live) {
    return {
      rank: live.rank,
      total: live.total,
      leading: live.leading,
      leadBy: live.leadBy,
      topRival: live.topRival?.name,
    };
  }

  const board = [
    { name: CURRENT_USER.name, steps: yourSteps, isYou: true },
    ...rivalsFor(ch.id).map((r) => ({ ...r, isYou: false as const })),
  ].sort((a, b) => b.steps - a.steps);
  const rank = board.findIndex((r) => r.isYou) + 1;
  const you = board.find((r) => r.isYou)!;
  const ahead = board[rank - 2];
  const behind = board[rank];
  return {
    rank,
    total: board.length,
    leading: rank === 1,
    leadBy: rank === 1 ? you.steps - (behind?.steps ?? 0) : (ahead?.steps ?? 0) - you.steps,
    topRival: board.find((r) => !r.isYou)?.name,
  };
}

export interface Competitor {
  id: string;
  name: string;
  handle: string;
  steps: number;
  stakeCents: number;
  color: string;
  isYou?: boolean;
}

function rivalSteps(
  challengeId: string,
  participantId: string,
  index: number,
  competitorSnapshots?: Record<string, CompetitorSnapshot>,
): number {
  return snapshotForMember(
    competitorSnapshots ?? {},
    challengeId,
    participantId,
    index,
  ).todaySteps;
}

export interface LeaderboardEntry extends Competitor {
  rank: number;
  share: number;
  gapToYou: number;
}

export interface CompetitionState {
  entries: LeaderboardEntry[];
  rank: number;
  total: number;
  leading: boolean;
  leadBy: number;
  topRival?: LeaderboardEntry;
  potCents: number;
  yourSteps: number;
  /** False before a scheduled race begins — no standings yet. */
  started: boolean;
}

export function hasCompetition(ch: Challenge): boolean {
  return ch.format === "race";
}

export function competitionState(
  ch: Challenge,
  yourTodaySteps: number,
  live?: boolean,
  now = Date.now(),
  competitorSnapshots?: Record<string, CompetitorSnapshot>,
): CompetitionState | null {
  if (!hasCompetition(ch)) return null;

  const started = live ?? challengePhase(ch, now) === "live";
  const roster = ch.participants ?? [];
  const yourSteps = memberStepsInChallenge(
    ch,
    CURRENT_USER.id,
    yourTodaySteps,
    0,
    now,
  );

  const board: Competitor[] = [
    {
      id: CURRENT_USER.id,
      name: CURRENT_USER.name,
      handle: CURRENT_USER.handle,
      steps: started ? yourSteps : 0,
      stakeCents: ch.stakeCents,
      color: CURRENT_USER.color,
      isYou: true,
    },
    ...roster.map((member, index) => {
      const demo = rivalSteps(ch.id, member.id, index, competitorSnapshots);
      const steps = memberStepsInChallenge(ch, member.id, 0, demo, now);
      return {
        id: member.id,
        name: member.name,
        handle: member.handle,
        steps: started ? steps : 0,
        stakeCents: member.stakeCents,
        color: member.color,
      };
    }),
  ].sort((a, b) => b.steps - a.steps);

  const maxSteps = Math.max(board[0]?.steps ?? 0, 1);
  const you = board.find((row) => row.isYou)!;
  const rank = board.findIndex((row) => row.isYou) + 1;
  const ahead = board[rank - 2];
  const behind = board[rank];

  const entries: LeaderboardEntry[] = board.map((row, index) => ({
    ...row,
    rank: index + 1,
    share: started ? row.steps / maxSteps : 0,
    gapToYou: started ? row.steps - yourSteps : 0,
  }));

  return {
    entries,
    rank,
    total: board.length,
    leading: started && rank === 1 && you.steps > 0,
    leadBy: started
      ? rank === 1
        ? you.steps - (behind?.steps ?? 0)
        : (ahead?.steps ?? 0) - you.steps
      : 0,
    topRival: started
      ? rank === 1
        ? entries.find((row) => row.rank === 2)
        : entries.find((row) => row.rank === rank - 1)
      : undefined,
    potCents: board.reduce((sum, row) => sum + row.stakeCents, 0),
    yourSteps,
    started,
  };
}

export function competitionHeadline(state: CompetitionState): {
  title: string;
  subtitle: string;
  tone: "lead" | "chase" | "neutral";
} {
  if (!state.started) {
    return {
      title: "Waiting to start",
      subtitle: `${state.total} joined · steps haven't started yet`,
      tone: "neutral",
    };
  }

  if (state.leading) {
    const rival = state.topRival;
    return {
      title: `Ahead by ${fmtSteps(state.leadBy)}`,
      subtitle: rival
        ? `${rival.name} is ${fmtSteps(Math.abs(rival.gapToYou))} behind`
        : "You're in 1st",
      tone: "lead",
    };
  }

  const rival = state.topRival;
  return {
    title: `${fmtSteps(state.leadBy)} behind ${rival?.name ?? "1st"}`,
    subtitle: rival
      ? `${fmtSteps(rival.steps)} steps to take the lead`
      : "Push to move up",
    tone: "chase",
  };
}