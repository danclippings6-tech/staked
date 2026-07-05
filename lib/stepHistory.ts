import type { Challenge } from "./challenges";
import { dateKey, dayStart } from "./dailyProgress";
import type { HealthSource } from "./healthSource";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAY_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export type StepHistory = Record<string, number>;

export interface ChallengeStepDay {
  date: string;
  weekday: string;
  weekdayShort: string;
  steps: number;
  isToday: boolean;
  hit: boolean;
  /** False when the phone has no step record for that day (e.g. beyond 7-day window). */
  hasData: boolean;
}

export function challengeStepDays(
  ch: Challenge,
  stepHistory: StepHistory,
  todaySteps: number,
  now = Date.now(),
  healthSource: HealthSource = "demo",
): ChallengeStepDay[] {
  if (ch.format !== "daily" || ch.startedAt == null) return [];
  if (now < ch.startedAt) return [];

  const target = ch.dailyTarget ?? 10_000;
  const todayKey = dateKey(now);
  const days: ChallengeStepDay[] = [];

  let cursor = dayStart(ch.startedAt);
  const lastDay = Math.min(dayStart(now), dayStart(ch.endsAt));

  while (cursor <= lastDay) {
    const key = dateKey(cursor);
    const weekday = WEEKDAYS[new Date(cursor).getDay()]!;
    const isToday = key === todayKey;
    const recorded = isToday ? todaySteps : stepHistory[key];
    const hasData =
      isToday ||
      recorded != null ||
      (healthSource === "demo" && key in stepHistory);
    const steps = recorded ?? 0;
    const hit = hasData && steps >= target;
    const dayIndex = new Date(cursor).getDay();

    days.push({
      date: key,
      weekday,
      weekdayShort: WEEKDAY_SHORT[dayIndex]!,
      steps,
      isToday,
      hit,
      hasData,
    });
    cursor += 86_400_000;
  }

  return days;
}

export function buildDemoStepHistory(
  survivorStartTs: number,
  monthStartTs: number,
): StepHistory {
  const hist: StepHistory = {
    [dateKey(survivorStartTs)]: 10_420,
    [dateKey(survivorStartTs + 86_400_000)]: 10_850,
    [dateKey(survivorStartTs + 2 * 86_400_000)]: 10_180,
  };

  for (let i = 0; i < 11; i++) {
    const key = dateKey(monthStartTs + i * 86_400_000);
    hist[key] = i === 5 ? 7_200 : 12_000 + ((i * 419) % 2_400);
  }

  return hist;
}