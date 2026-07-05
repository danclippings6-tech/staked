/**
 * Step reads from Apple Health (react-native-health) with a Pedometer
 * fallback (expo-sensors / CoreMotion). Works in Expo Go via Pedometer;
 * a dev build with react-native-health gets full HealthKit history.
 */
import { Platform } from "react-native";
import { Pedometer } from "expo-sensors";
import type { Challenge } from "./challenges";
import { dateKey, dayStart } from "./dailyProgress";
import type { StepHistory } from "./stepHistory";
import {
  type HealthSource,
  PEDOMETER_HISTORY_DAYS,
  stepHistoryEarliestMs,
} from "./healthSource";

export type { HealthSource } from "./healthSource";
export { PEDOMETER_HISTORY_DAYS, stepHistoryEarliestMs } from "./healthSource";

export interface HealthSyncResult {
  todaySteps: number;
  stepHistory: StepHistory;
  source: HealthSource;
  synced: boolean;
}

interface HealthKitModule {
  Constants: {
    Permissions: { Steps: string };
  };
  initHealthKit(opts: unknown, cb: (err: unknown) => void): void;
  getSamples(
    opts: unknown,
    cb: (err: unknown, results: unknown[]) => void,
  ): void;
}

let hk: HealthKitModule | null = null;
let hkAttempted = false;
let authorized = false;

function loadHealthKit(): HealthKitModule | null {
  if (hkAttempted) return hk;
  hkAttempted = true;
  try {
    // Metro stubs this in Expo Go — see metro.config.js.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("react-native-health") as { default?: HealthKitModule };
    hk = mod?.default ?? null;
  } catch {
    hk = null;
  }
  return hk;
}

function healthSource(): HealthSource {
  if (Platform.OS === "web") return "demo";
  return loadHealthKit() ? "healthkit" : "pedometer";
}

export async function requestHealthAuthorization(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  if (authorized) return true;

  const native = loadHealthKit();
  if (native) {
    return new Promise<boolean>((resolve) => {
      native.initHealthKit(
        {
          permissions: {
            read: [native.Constants.Permissions.Steps],
            write: [],
          },
        },
        (err) => {
          authorized = !err;
          resolve(authorized);
        },
      );
    });
  }

  try {
    const ok = await Pedometer.isAvailableAsync();
    if (!ok) return false;
    const perm = await Pedometer.requestPermissionsAsync();
    authorized = perm.status === "granted";
    return authorized;
  } catch {
    return false;
  }
}

async function getStepsForRange(start: Date, end: Date): Promise<number> {
  const native = loadHealthKit();
  if (native) {
    return new Promise<number>((resolve) => {
      native.getSamples(
        {
          startDate: start.toISOString(),
          endDate: end.toISOString(),
          type: "StepCount",
        },
        (err, raw) => {
          if (err || !Array.isArray(raw)) {
            resolve(0);
            return;
          }
          const total = raw.reduce<number>((sum, row) => {
            const rec = row as Record<string, unknown>;
            const entered =
              (rec.metadata as Record<string, unknown> | undefined)?.[
                "HKWasUserEntered"
              ] === true;
            if (entered) return sum;
            return sum + Math.round((rec.value as number) ?? 0);
          }, 0);
          resolve(total);
        },
      );
    });
  }

  if (Platform.OS !== "ios") return 0;

  try {
    const r = await Pedometer.getStepCountAsync(start, end);
    return r?.steps ?? 0;
  } catch {
    return 0;
  }
}

export async function getTodaySteps(now = Date.now()): Promise<number> {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return getStepsForRange(start, new Date(now));
}

export function dailyHistoryRange(
  challenges: Challenge[],
  now = Date.now(),
): { start: number; end: number } | null {
  const live = challenges.filter(
    (c) => c.format === "daily" && c.startedAt != null && now >= c.startedAt,
  );
  if (live.length === 0) return null;
  const start = Math.min(...live.map((c) => dayStart(c.startedAt!)));
  const end = Math.min(
    dayStart(now),
    Math.max(...live.map((c) => dayStart(c.endsAt))),
  );
  return { start, end };
}

export async function getStepHistoryForRange(
  startTs: number,
  endTs: number,
  now = Date.now(),
): Promise<StepHistory> {
  const hist: StepHistory = {};
  const todayStart = dayStart(now);
  const source = healthSource();
  const earliest = stepHistoryEarliestMs(now, source);
  let cursor = dayStart(startTs);
  const lastDay = Math.min(dayStart(endTs), todayStart);
  const fetches: Promise<void>[] = [];

  while (cursor <= lastDay) {
    if (source === "pedometer" && cursor < earliest) {
      cursor += 86_400_000;
      continue;
    }

    const key = dateKey(cursor);
    const start = new Date(cursor);
    const end =
      cursor === todayStart
        ? new Date(now)
        : new Date(cursor + 86_400_000 - 1);

    fetches.push(
      getStepsForRange(start, end).then((steps) => {
        hist[key] = steps;
      }),
    );
    cursor += 86_400_000;
  }

  await Promise.all(fetches);
  return hist;
}

export async function getChallengeStepHistory(
  ch: Challenge,
  now = Date.now(),
): Promise<StepHistory> {
  if (ch.format !== "daily" || ch.startedAt == null || now < ch.startedAt) {
    return {};
  }
  return getStepHistoryForRange(ch.startedAt, ch.endsAt, now);
}

export async function syncHealthSteps(
  challenges: Challenge[],
  fallbackHistory: StepHistory,
  fallbackToday: number,
  now = Date.now(),
): Promise<HealthSyncResult> {
  if (Platform.OS === "web") {
    return {
      todaySteps: fallbackToday,
      stepHistory: fallbackHistory,
      source: "demo",
      synced: false,
    };
  }

  const ok = await requestHealthAuthorization();
  if (!ok) {
    return {
      todaySteps: fallbackToday,
      stepHistory: fallbackHistory,
      source: "demo",
      synced: false,
    };
  }

  const range = dailyHistoryRange(challenges, now);
  const [todaySteps, appleHistory] = await Promise.all([
    getTodaySteps(now),
    range
      ? getStepHistoryForRange(range.start, range.end, now)
      : Promise.resolve({} as StepHistory),
  ]);

  const hasAppleData =
    todaySteps > 0 || Object.keys(appleHistory).length > 0;

  if (!hasAppleData) {
    return {
      todaySteps: fallbackToday,
      stepHistory: fallbackHistory,
      source: "demo",
      synced: false,
    };
  }

  return {
    todaySteps: todaySteps > 0 ? todaySteps : fallbackToday,
    stepHistory: { ...fallbackHistory, ...appleHistory },
    source: healthSource(),
    synced: true,
  };
}

export function healthSourceLabel(source: HealthSource): string | null {
  switch (source) {
    case "healthkit":
      return "From Apple Health";
    case "pedometer":
      return `From iPhone · last ${PEDOMETER_HISTORY_DAYS} days`;
    default:
      return null;
  }
}