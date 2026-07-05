import { dayStart } from "./dailyProgress";

export type HealthSource = "healthkit" | "pedometer" | "demo";

/** CMPedometer (Expo Go) only returns reliable history for about a week. */
export const PEDOMETER_HISTORY_DAYS = 7;

export function stepHistoryEarliestMs(
  now: number,
  source: HealthSource,
): number {
  if (source !== "pedometer") return 0;
  return dayStart(now - (PEDOMETER_HISTORY_DAYS - 1) * 86_400_000);
}