import type { CompetitionState } from "./competition";
import type { DailyStandingsState, DailyStandingMember } from "./dailyStandings";
import type { Challenge } from "./challenges";
import { challengePhase } from "./challenges";

export interface PodiumEntry {
  id: string;
  name: string;
  color: string;
  steps: number;
  rank: number;
  isYou: boolean;
  status?: DailyStandingMember["status"];
  daysHit?: number;
}

export interface PodiumState {
  entries: PodiumEntry[];
  yourRank: number;
  total: number;
  refreshedAt?: number;
  metric: "steps" | "days";
}

function topThreeWithYou(sorted: PodiumEntry[]): PodiumEntry[] {
  if (sorted.length <= 3) return sorted;
  const you = sorted.find((row) => row.isYou);
  const top = sorted.slice(0, 3);
  if (!you || top.some((row) => row.isYou)) return top;
  return [sorted[0]!, sorted[1]!, you];
}

function fromDailyMembers(members: DailyStandingMember[]): PodiumEntry[] {
  const active = members.filter((m) => m.status !== "out");
  const pool = active.length > 0 ? active : members;
  const sorted = [...pool].sort((a, b) => {
    if (b.todaySteps !== a.todaySteps) return b.todaySteps - a.todaySteps;
    return b.daysHit - a.daysHit;
  });

  return sorted.map((member, index) => ({
    id: member.id,
    name: member.isYou ? "You" : member.name,
    color: member.color,
    steps: member.todaySteps,
    rank: index + 1,
    isYou: !!member.isYou,
    status: member.status,
    daysHit: member.daysHit,
  }));
}

export function podiumFromDaily(
  standings: DailyStandingsState,
  refreshedAt?: number,
): PodiumState {
  const ranked = fromDailyMembers(standings.members);
  const you = ranked.find((row) => row.isYou);
  return {
    entries: topThreeWithYou(ranked),
    yourRank: you?.rank ?? ranked.length,
    total: standings.members.filter((m) => m.status !== "out").length,
    refreshedAt,
    metric: "steps",
  };
}

export function podiumFromRace(
  state: CompetitionState,
  refreshedAt?: number,
): PodiumState {
  const ranked: PodiumEntry[] = state.entries.map((row) => ({
    id: row.id,
    name: row.isYou ? "You" : row.name,
    color: row.color,
    steps: row.steps,
    rank: row.rank,
    isYou: !!row.isYou,
  }));

  return {
    entries: topThreeWithYou(ranked),
    yourRank: state.rank,
    total: state.total,
    refreshedAt,
    metric: "steps",
  };
}

export function podiumForChallenge(
  ch: Challenge,
  daily: DailyStandingsState | null,
  race: CompetitionState | null,
  refreshedAt?: number,
  now = Date.now(),
): PodiumState | null {
  if (challengePhase(ch, now) === "scheduled") return null;
  if (ch.format === "daily" && daily) {
    return podiumFromDaily(daily, refreshedAt);
  }
  if (ch.format === "race" && race?.started) {
    return podiumFromRace(race, refreshedAt);
  }
  return null;
}

export function podiumHeadline(state: PodiumState): string {
  if (state.yourRank === 1) return "You're in 1st";
  if (state.yourRank === 2) return "2nd place — closing in";
  if (state.yourRank === 3) return "On the podium";
  return `${state.yourRank}${ordinal(state.yourRank)} of ${state.total}`;
}

function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return "th";
  switch (n % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}