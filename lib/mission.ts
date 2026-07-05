import type { Challenge, ChallengeFormat } from "./challenges";
import {
  challengePhase,
  challengeSchedule,
  formatLabel,
  formatStartTime,
  potCents,
} from "./challenges";
import { competitionState, raceStanding } from "./competition";
import { money, steps as fmtSteps } from "./format";

export interface Mission {
  challengeId: string;
  potLabel: string;
  format: ChallengeFormat;
  targetSteps: number;
  todaySteps: number;
  stakeCents: number;
  deadlineMs: number;
  dayElapsedMs: number;
  lastSyncedAt: number;
  startsAt?: number;
  isScheduled?: boolean;
  missRule: string;
}

export interface ChallengeSummary {
  headline: string;
  subline: string;
  tone?: "success" | "danger" | "neutral";
}

export function msUntilMidnight(now = Date.now()): number {
  const d = new Date(now);
  d.setHours(23, 59, 59, 999);
  return Math.max(0, d.getTime() - now);
}

export function isDailyMission(m: Mission): boolean {
  return m.format === "daily" && m.targetSteps > 0;
}

export function isRaceMission(m: Mission): boolean {
  return m.format === "race";
}

export function isStepBattleMission(m: Mission): boolean {
  return m.format === "race";
}

export function remaining(m: Mission): number {
  if (!isDailyMission(m)) return 0;
  return Math.max(0, m.targetSteps - m.todaySteps);
}

export function progress(m: Mission): number {
  if (!isDailyMission(m)) return 0;
  return Math.min(1, m.todaySteps / m.targetSteps);
}

/** True when today's step target is already met (safe until midnight). */
export function hitTargetToday(m: Mission): boolean {
  return isDailyMission(m) && remaining(m) === 0;
}

export function stepHeroChip(m: Mission): {
  label: string;
  tone: "done" | "closing" | "pace";
} | null {
  if (!isDailyMission(m)) return null;
  if (hitTargetToday(m)) return { label: "Locked in", tone: "done" };
  if (nearTargetToday(m)) return { label: "Closing in", tone: "closing" };
  if (projectedSteps(m) >= m.targetSteps) {
    return { label: "On pace", tone: "pace" };
  }
  return null;
}

/** Close to today's target — ring gap matters more than total walked. */
export function nearTargetToday(m: Mission, threshold = 0.8): boolean {
  if (!isDailyMission(m) || hitTargetToday(m)) return false;
  return progress(m) >= threshold;
}

/** Minimal line when the ring is almost closed. */
export function closingStatusLine(m: Mission): string {
  const left = remaining(m);
  const until = deadlineClock(m.deadlineMs);
  if (left <= 250) return `${fmtSteps(left)} left · ${until}`;
  return `${fmtSteps(left)} left · ${until} left`;
}



export function walkMinutes(stepCount: number): number {
  return Math.max(1, Math.ceil(stepCount / 100));
}

export function deadlineClock(ms: number): string {
  if (ms <= 0) return "0m";
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (h >= 24) {
    const days = Math.ceil(ms / 86_400_000);
    return `${days}d`;
  }
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function challengeRunsLabel(endsAt: number, now = Date.now()): string {
  const days = Math.max(1, Math.ceil((endsAt - now) / 86_400_000));
  if (days === 1) return "Ends tomorrow";
  return `${days} days to go`;
}

export function projectedSteps(m: Mission): number {
  const elapsed = m.dayElapsedMs / 3_600_000;
  const total = (m.dayElapsedMs + m.deadlineMs) / 3_600_000;
  if (elapsed <= 0) return m.todaySteps;
  const raw = (m.todaySteps / elapsed) * total;
  return Math.round(raw / 100) * 100;
}

type PaceState = "hit" | "on-track" | "behind" | "n/a";

function paceState(m: Mission): PaceState {
  if (!isDailyMission(m)) return "n/a";
  if (hitTargetToday(m)) return "hit";
  return projectedSteps(m) >= m.targetSteps ? "on-track" : "behind";
}

/** Factual status under today's progress bar. */
export function todayStatusLine(m: Mission): string {
  if (hitTargetToday(m)) {
    return `Safe until midnight · ${deadlineClock(m.deadlineMs)} left`;
  }
  const until = deadlineClock(m.deadlineMs);
  const proj = projectedLabel(m);
  if (proj) return `${proj} · ${until} left`;
  return `${fmtSteps(remaining(m))} left · ${until} left`;
}

/** Pace line under today's progress bar. */
export function projectedLabel(m: Mission): string | null {
  if (!isDailyMission(m) || hitTargetToday(m)) return null;
  const proj = projectedSteps(m);
  if (paceState(m) === "on-track") {
    return `~${fmtSteps(proj)} projected · on pace`;
  }
  return `~${fmtSteps(proj)} projected`;
}

export function challengeSummary(
  ch: Challenge,
  todaySteps: number,
  now = Date.now(),
): ChallengeSummary {
  const phase = challengePhase(ch, now);

  if (phase === "ended") {
    return {
      headline: "Ended",
      subline: challengeSchedule(ch, now),
      tone: "neutral",
    };
  }

  if (phase === "scheduled") {
    const start = ch.startedAt ?? ch.startsAt ?? now;
    const until = Math.max(0, start - now);
    const roster = competitionState(ch, 0);
    const joined = roster?.total ?? 1 + (ch.participants?.length ?? 0);
    const pot = roster?.potCents ?? potCents(ch);
    const startLine = formatStartTime(start);
    if (ch.format === "daily") {
      const target = ch.dailyTarget ?? 10_000;
      const days = ch.durationDays ?? 7;
      return {
        headline: `Starts in ${deadlineClock(until)}`,
        subline: `${fmtSteps(target)} daily · ${days} days · ${joined > 1 ? `${joined} joined · ` : ""}${pot > 0 ? `${money(pot)} pot · ` : ""}${startLine}`,
        tone: "neutral",
      };
    }
    return {
      headline: `Starts in ${deadlineClock(until)}`,
      subline: `${joined} joined · ${money(pot)} pot · ${startLine}`,
      tone: "neutral",
    };
  }

  if (ch.format === "daily") {
    const target = ch.dailyTarget ?? 10_000;
    if (todaySteps >= target) {
      return {
        headline: "Complete",
        subline: `Safe until midnight · ${deadlineClock(msUntilMidnight(now))} left`,
        tone: "success",
      };
    }
    return {
      headline: fmtSteps(todaySteps),
      subline: `${challengeSchedule(ch, now)} · due by midnight`,
      tone: "neutral",
    };
  }

  if (ch.format === "race") {
    const standing = raceStanding(ch, todaySteps, now);
    if (!standing) {
      return {
        headline: formatLabel(ch.format),
        subline: challengeSchedule(ch, now),
        tone: "neutral",
      };
    }
    const rival = standing.topRival ?? "1st";
    const timeLeft = deadlineClock(Math.max(0, ch.endsAt - now));
    return {
      headline: standing.leading
        ? `Leading · ${fmtSteps(standing.leadBy)} ahead`
        : `${fmtSteps(standing.leadBy)} behind ${rival}`,
      subline: `${timeLeft} left · ${standing.total} racing · ${money(potCents(ch))} pot`,
      tone: standing.leading ? "success" : "neutral",
    };
  }

  return {
    headline: formatLabel(ch.format),
    subline: challengeSchedule(ch, now),
    tone: "neutral",
  };
}

export function updatedLabel(lastSyncedAt: number, now = Date.now()): string {
  const ms = now - lastSyncedAt;
  if (ms < 60_000) return "just now";
  if (ms < 3600_000) return `${Math.round(ms / 60_000)}m ago`;
  return `${Math.round(ms / 3600_000)}h ago`;
}