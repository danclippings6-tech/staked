import type { Challenge } from "./challenges";
import {
  isSurvivorDaily,
  potCents as totalPotCents,
} from "./challenges";
import {
  snapshotForMember,
  type CompetitorSnapshot,
} from "./competitorSnapshots";
import {
  dailyEliminated,
  daysHitLabel,
  type DailyProgress,
} from "./dailyProgress";
import { steps as fmtSteps } from "./format";
import { ME_ID } from "./user";
import type { UserProfile } from "./profile";

export type DailyStandingStatus = "hit" | "active" | "out";

export interface DailyStandingMember {
  id: string;
  name: string;
  handle: string;
  color: string;
  stakeCents: number;
  status: DailyStandingStatus;
  todaySteps: number;
  daysHit: number;
  isYou?: boolean;
}

export interface DailyStandingsState {
  members: DailyStandingMember[];
  stillIn: number;
  hitToday: number;
  potCents: number;
  leaderDaysHit: number;
  leaderName?: string;
  yourDaysHit: number;
  survivor: boolean;
}

export function dailyMemberSubline(
  member: DailyStandingMember,
  survivor = true,
): string {
  const hits = daysHitLabel(member.daysHit);
  if (member.status === "out") return hits;
  if (member.isYou && member.daysHit === 0 && member.status === "active") {
    return survivor ? `${hits} · still in` : hits;
  }
  return hits;
}

/** One quiet line under the member name — no table columns. */
export function dailyMemberStatusLine(
  member: DailyStandingMember,
  leaderDaysHit: number,
  survivor = true,
): string {
  const hits = daysHitLabel(member.daysHit);
  if (member.status === "hit") return `Done today · ${hits}`;
  if (member.status === "out" && !member.isYou) {
    return `${fmtSteps(member.todaySteps)} today · ${hits}`;
  }
  const today = `${fmtSteps(member.todaySteps)} today`;
  const leading =
    member.status !== "out" &&
    leaderDaysHit > 0 &&
    member.daysHit === leaderDaysHit
      ? " · Leading"
      : "";
  if (member.isYou && member.daysHit === 0 && member.status === "active") {
    return survivor ? `${today} · still in` : `${today} · ${hits}${leading}`;
  }
  return `${today} · ${hits}${leading}`;
}

export function dailyStandings(
  ch: Challenge,
  yourSteps: number,
  target: number,
  progress: DailyProgress | null,
  me?: Pick<UserProfile, "id" | "name" | "handle" | "color">,
  competitorSnapshots?: Record<string, CompetitorSnapshot>,
): DailyStandingsState | null {
  const roster = ch.participants ?? [];
  if (roster.length === 0) return null;

  const survivor = isSurvivorDaily(ch);
  const youHit = yourSteps >= target;
  const youOut = survivor && progress != null && dailyEliminated(ch, progress);
  const yourDaysHit = progress?.daysHit ?? 0;

  const you = me ?? {
    id: ME_ID,
    name: "You",
    handle: "@you",
    color: "#FAFAFA",
  };

  const members: DailyStandingMember[] = [
    {
      id: you.id,
      name: you.name,
      handle: you.handle,
      color: you.color,
      stakeCents: ch.stakeCents,
      status: youOut ? "out" : youHit ? "hit" : "active",
      todaySteps: yourSteps,
      daysHit: yourDaysHit,
      isYou: true,
    },
    ...roster.map((p, index) => {
      const demo = snapshotForMember(
        competitorSnapshots ?? {},
        ch.id,
        p.id,
        index,
      );
      const status =
        !survivor && demo.status === "out" ? "active" : demo.status;
      return {
        ...p,
        status,
        todaySteps: demo.todaySteps,
        daysHit: demo.daysHit,
      };
    }),
  ];

  const stillInMembers = members.filter((m) => m.status !== "out");
  const leaderDaysHit = stillInMembers.reduce(
    (max, m) => Math.max(max, m.daysHit),
    0,
  );
  const youMember = members.find((m) => m.isYou);
  const leader = stillInMembers.find((m) => m.daysHit === leaderDaysHit);

  return {
    members: [...members].sort((a, b) => {
      if (a.status === "out" && b.status !== "out") return 1;
      if (b.status === "out" && a.status !== "out") return -1;
      return b.daysHit - a.daysHit;
    }),
    stillIn: stillInMembers.length,
    hitToday: members.filter((m) => m.status === "hit").length,
    /** Total committed — eliminated players' stakes stay in the pot. */
    potCents: totalPotCents(ch),
    leaderDaysHit,
    leaderName: leader?.name,
    yourDaysHit: youMember?.daysHit ?? 0,
    survivor,
  };
}

export interface DailyStandingDisplay {
  primary: string;
  secondary?: string;
  status: DailyStandingStatus;
}

export function dailyStandingDisplay(
  member: DailyStandingMember,
  target: number,
): DailyStandingDisplay {
  if (member.status === "out") {
    if (member.isYou) {
      return {
        primary: fmtSteps(member.todaySteps),
        secondary: "today",
        status: "out",
      };
    }
    return { primary: "Out", status: "out" };
  }
  if (member.status === "hit") {
    return {
      primary: "Complete",
      secondary: fmtSteps(member.todaySteps),
      status: "hit",
    };
  }
  return {
    primary: fmtSteps(member.todaySteps),
    secondary: "today",
    status: "active",
  };
}