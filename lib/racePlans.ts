import { formatStartTime } from "./challenges";
import { formatRaceDuration } from "./format";

export type RacePlanId = "now-24h" | "now-3d" | "tomorrow-week";

export interface RacePlan {
  id: RacePlanId;
  title: string;
  detail: string;
  startNow: boolean;
  durationHours: number;
  startsAt: number;
}

function tomorrowMorning(now = Date.now()): number {
  const d = new Date(now);
  d.setDate(d.getDate() + 1);
  d.setHours(8, 0, 0, 0);
  return d.getTime();
}

export function buildRacePlans(now = Date.now()): RacePlan[] {
  const plans: Array<Omit<RacePlan, "detail"> & { startMs: number }> = [
    {
      id: "now-24h",
      title: "24-hour sprint",
      startNow: true,
      durationHours: 24,
      startsAt: now,
      startMs: now,
    },
    {
      id: "now-3d",
      title: "3-day race",
      startNow: true,
      durationHours: 72,
      startsAt: now,
      startMs: now,
    },
    {
      id: "tomorrow-week",
      title: "Week race",
      startNow: false,
      durationHours: 168,
      startsAt: tomorrowMorning(now),
      startMs: tomorrowMorning(now),
    },
  ];

  return plans.map((plan) => {
    const endMs = plan.startMs + plan.durationHours * 3600_000;
    const startLine = plan.startNow
      ? "Starts now"
      : `Starts ${formatStartTime(plan.startMs)}`;
    const endLine = `Ends ${formatStartTime(endMs)}`;
    const length = formatRaceDuration(plan.durationHours * 3600_000);
    return {
      id: plan.id,
      title: plan.title,
      detail: `${startLine} · ${endLine} · ${length}`,
      startNow: plan.startNow,
      durationHours: plan.durationHours,
      startsAt: plan.startsAt,
    };
  });
}

export function racePlanById(id: RacePlanId, now = Date.now()): RacePlan {
  const plans = buildRacePlans(now);
  return plans.find((plan) => plan.id === id) ?? plans[0];
}

export const DEFAULT_RACE_PLAN: RacePlanId = "now-24h";