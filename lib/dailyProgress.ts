import type { Challenge } from "./challenges";
import { isSurvivorDaily } from "./challenges";
import type { StepHistory } from "./stepHistory";
import {
  type HealthSource,
  stepHistoryEarliestMs,
} from "./healthSource";

export type DayStatus =
  | "hit"
  | "missed"
  | "today"
  | "today-hit"
  | "upcoming"
  | "unknown"
  /** Survivor only — days after your first miss don't count as additional misses. */
  | "void";

export interface DailyDay {
  date: string;
  dayNumber: number;
  weekday: string;
  status: DayStatus;
}

export interface DailyProgress {
  currentDay: number;
  totalDays: number;
  daysHit: number;
  daysMissed: number;
  daysLeft: number;
  days: DailyDay[];
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function dayStart(ts = Date.now()): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export type DailyStartOption = "today" | "tomorrow" | "monday" | "week";

export function nextMondayMs(now = Date.now()): number {
  const d = new Date(dayStart(now));
  const dow = d.getDay();
  const daysToAdd = dow === 0 ? 1 : dow === 1 ? 7 : 8 - dow;
  d.setDate(d.getDate() + daysToAdd);
  return d.getTime();
}

export function dailyStartOptionMs(
  option: DailyStartOption,
  now = Date.now(),
): number {
  const today = dayStart(now);
  switch (option) {
    case "today":
      return today;
    case "tomorrow":
      return today + 86_400_000;
    case "monday":
      return nextMondayMs(now);
    case "week":
      return today + 7 * 86_400_000;
  }
}

export function dailyStartOptionLabel(
  option: DailyStartOption,
  now = Date.now(),
): string {
  switch (option) {
    case "today":
      return "Today";
    case "tomorrow":
      return "Tomorrow";
    case "monday":
      return "Next Monday";
    case "week":
      return "In 7 days";
  }
}

export const DAILY_START_LOOKAHEAD = 14;

export function upcomingStartDays(
  now = Date.now(),
  count = DAILY_START_LOOKAHEAD,
): number[] {
  const base = dayStart(now);
  return Array.from({ length: count }, (_, i) => base + i * 86_400_000);
}

export function daysUntilStart(startMs: number, now = Date.now()): number {
  return Math.round((dayStart(startMs) - dayStart(now)) / 86_400_000);
}

export function startDayHeadline(startMs: number, now = Date.now()): string {
  const diff = daysUntilStart(startMs, now);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  const d = new Date(startMs);
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

export function startDaySubline(
  startMs: number,
  durationDays: number | null,
  now = Date.now(),
): string {
  const diff = daysUntilStart(startMs, now);
  if (diff === 0) return "Day 1 due by midnight tonight";
  if (diff === 1) return "Starts tomorrow morning";
  if (diff < 7) return `Starts in ${diff} days`;
  if (!durationDays) return "Pick how long the run lasts above";
  const end = new Date(startMs);
  end.setDate(end.getDate() + durationDays - 1);
  const endLabel = end.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  return `${durationDays} days · ends ${endLabel}`;
}

/** @deprecated Use dailyStartOptionMs */
export function defaultDailyStartDate(): Date {
  return new Date(dailyStartOptionMs("tomorrow"));
}

/** @deprecated Use dailyStartOptionMs */
export function dailyStartMs(startNow: boolean, startDate: Date): number {
  return startNow ? dayStart(Date.now()) : dayStart(startDate.getTime());
}

/** @deprecated Preset options are always valid */
export function dailyStartValid(
  startNow: boolean,
  startDate: Date,
  now = Date.now(),
): boolean {
  if (startNow) return true;
  return dayStart(startDate.getTime()) > dayStart(now);
}

export function dateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function dailyProgress(
  ch: Challenge,
  todaySteps: number,
  now = Date.now(),
  stepHistory?: StepHistory,
  healthSource: HealthSource = "demo",
): DailyProgress | null {
  if (ch.format !== "daily" || ch.startedAt == null) return null;
  if (now < ch.startedAt) return null;

  const target = ch.dailyTarget ?? 10_000;
  const hitSet = new Set(ch.hitDates ?? []);
  const todayKey = dateKey(now);
  const todayHit = todaySteps >= target;

  const days: DailyDay[] = [];
  let cursor = dayStart(ch.startedAt);
  const lastDay = dayStart(ch.endsAt);

  while (cursor <= lastDay) {
    const key = dateKey(cursor);
    const weekday = WEEKDAYS[new Date(cursor).getDay()]!;
    let status: DayStatus;

    if (key === todayKey) {
      status = todayHit ? "today-hit" : "today";
    } else if (cursor > dayStart(now)) {
      status = "upcoming";
    } else if (stepHistory && key in stepHistory) {
      status = stepHistory[key]! >= target ? "hit" : "missed";
    } else if (
      healthSource !== "demo" &&
      cursor < stepHistoryEarliestMs(now, healthSource)
    ) {
      status = "unknown";
    } else if (hitSet.has(key)) {
      status = "hit";
    } else {
      status = "missed";
    }

    days.push({
      date: key,
      dayNumber: days.length + 1,
      weekday,
      status,
    });
    cursor += 86_400_000;
  }

  if (isSurvivorDaily(ch)) {
    const firstMiss = days.findIndex((d) => d.status === "missed");
    if (firstMiss >= 0) {
      for (let i = firstMiss + 1; i < days.length; i++) {
        if (days[i]!.status === "missed") days[i]!.status = "void";
      }
    }
  }

  const daysHit = days.filter(
    (d) => d.status === "hit" || d.status === "today-hit",
  ).length;
  const daysMissed = days.filter((d) => d.status === "missed").length;
  const currentDay =
    days.find((d) => d.status === "today" || d.status === "today-hit")
      ?.dayNumber ?? days.length;
  const daysLeft = Math.max(0, days.length - currentDay);

  return {
    currentDay,
    totalDays: days.length,
    daysHit,
    daysMissed,
    daysLeft,
    days,
  };
}

/** Survivor dailies only — one miss ends your run. */
export function dailyEliminated(
  ch: Challenge,
  progress: DailyProgress,
): boolean {
  return isSurvivorDaily(ch) && progress.daysMissed > 0;
}

export function firstMissedDay(progress: DailyProgress): DailyDay | null {
  return progress.days.find((d) => d.status === "missed") ?? null;
}

export function dailyProgressLabel(progress: DailyProgress): string {
  return `Day ${progress.currentDay} of ${progress.totalDays}`;
}

export function daysHitLabel(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"} hit`;
}

export function dailyHitLabel(progress: DailyProgress): string {
  return `${progress.daysHit} of ${progress.totalDays} days hit`;
}

/** Challenge-detail line — survivor shows pace; cumulative shows hit vs missed. */
export function dailyChallengeStatsLine(
  ch: Challenge,
  progress: DailyProgress,
): string {
  if (dailyEliminated(ch, progress)) return "Out";
  if (isSurvivorDaily(ch)) {
    const sub = dailyRunSubline(progress, ch);
    return sub ? `${dailyProgressLabel(progress)} · ${sub}` : dailyProgressLabel(progress);
  }
  const missed =
    progress.daysMissed === 1 ? "1 missed" : `${progress.daysMissed} missed`;
  const left =
    progress.daysLeft === 0
      ? "final day"
      : progress.daysLeft === 1
        ? "1 left"
        : `${progress.daysLeft} left`;
  return `${progress.daysHit} hit · ${missed} · ${left}`;
}

/** One quiet line under the day count — no hit/miss scoreboard. */
export function dailyRunSubline(
  progress: DailyProgress,
  ch?: Challenge,
): string | null {
  const unknown = progress.days.filter((d) => d.status === "unknown").length;
  if (unknown > 0) {
    return "Older days need Apple Health (dev build) for full history";
  }
  if (progress.daysMissed > 0) {
    if (ch && isSurvivorDaily(ch)) return "Out";
    const missed =
      progress.daysMissed === 1
        ? "1 day missed"
        : `${progress.daysMissed} days missed`;
    return missed;
  }
  if (progress.daysLeft === 0) return "Final day";
  if (progress.daysLeft === 1) return "1 day left";
  return `${progress.daysLeft} days left`;
}

export function dailyRunStatsLine(progress: DailyProgress, ch?: Challenge): string {
  const day = dailyProgressLabel(progress);
  const sub = dailyRunSubline(progress, ch);
  return sub ? `${day} · ${sub}` : day;
}

export function dailyRunSummary(progress: DailyProgress, ch?: Challenge): string {
  if (progress.daysMissed > 0) {
    if (ch && isSurvivorDaily(ch)) return "Out";
    const missed =
      progress.daysMissed === 1 ? "1 day missed" : `${progress.daysMissed} days missed`;
    if (progress.daysLeft === 0) return `${missed} · final day`;
    if (progress.daysLeft === 1) return `${missed} · 1 day left`;
    return `${missed} · ${progress.daysLeft} days left`;
  }
  if (progress.daysLeft === 0) return "Final day";
  if (progress.daysLeft === 1) return "1 day left";
  return `${progress.daysLeft} days left`;
}