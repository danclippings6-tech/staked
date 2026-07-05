import type { Challenge } from "./challenges";
import { challengePhase } from "./challenges";
import { steps as fmtSteps } from "./format";
import { CURRENT_USER } from "./user";

/** Races count steps from a lock time, not the full day total. */
export function usesStepBaseline(ch: Challenge): boolean {
  return ch.format === "race";
}

export function challengeCountingFrom(ch: Challenge): number | undefined {
  if (!usesStepBaseline(ch)) return undefined;
  return ch.countingFrom ?? ch.startsAt;
}

export function memberStepsInChallenge(
  ch: Challenge,
  memberId: string,
  todaySteps: number,
  demoSteps: number,
  now = Date.now(),
): number {
  if (!usesStepBaseline(ch)) return todaySteps;
  if (challengePhase(ch, now) !== "live") return 0;

  const from = challengeCountingFrom(ch);
  if (from == null || now < from) return 0;

  if (memberId === CURRENT_USER.id) {
    const baseline = ch.stepBaselines?.[memberId] ?? 0;
    return Math.max(0, todaySteps - baseline);
  }

  return demoSteps;
}

export function stepsBeforeStartNote(
  ch: Challenge,
  todaySteps: number,
  now = Date.now(),
): string | null {
  if (!usesStepBaseline(ch)) return null;
  if (challengePhase(ch, now) !== "live") return null;

  const baseline = ch.stepBaselines?.[CURRENT_USER.id];
  if (baseline == null || baseline <= 0) return null;

  return `${fmtSteps(baseline)} before start don't count`;
}