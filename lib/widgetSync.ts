import { Platform } from "react-native";
import type { Challenge } from "./challenges";
import { competitionState } from "./competition";
import { dailyProgress as getDailyProgress } from "./dailyProgress";
import { dailyStandings } from "./dailyStandings";
import { steps } from "./format";
import { podiumForChallenge } from "./leaderboard";
import { missionFromChallenge } from "./store";
import type { CompetitorSnapshot } from "./competitorSnapshots";
import type { StepHistory } from "./stepHistory";
import type { HealthSource } from "./health";
import type { UserProfile } from "./profile";
import { ME_ID } from "./profile";

export interface WidgetPayload {
  challengeId: string;
  challengeName: string;
  todaySteps: number;
  targetSteps: number;
  progress: number;
  yourRank: number;
  totalRacers: number;
  refreshedAt: number;
  rivals: { name: string; steps: number; rank: number; isYou: boolean }[];
}

type StoreSlice = {
  todaySteps: number;
  lastSyncedAt: number;
  stepHistory: StepHistory;
  healthSource: HealthSource;
  challenges: Challenge[];
  homeChallengeId: string;
  competitorSnapshots: Record<string, CompetitorSnapshot>;
  profiles: Record<string, UserProfile>;
};

export function buildWidgetPayload(state: StoreSlice, now = Date.now()): WidgetPayload | null {
  const ch =
    state.challenges.find((c) => c.id === state.homeChallengeId) ??
    state.challenges[0];
  if (!ch) return null;

  const mission = missionFromChallenge(
    ch,
    state.todaySteps,
    state.lastSyncedAt,
    now,
  );
  const progress =
    mission.targetSteps > 0
      ? Math.min(1, state.todaySteps / mission.targetSteps)
      : 0;
  const dailyProg =
    ch.format === "daily"
      ? getDailyProgress(
          ch,
          state.todaySteps,
          now,
          state.stepHistory,
          state.healthSource,
        )
      : null;
  const standings =
    ch.format === "daily" && dailyProg
      ? dailyStandings(
          ch,
          state.todaySteps,
          mission.targetSteps,
          dailyProg,
          state.profiles[ME_ID],
          state.competitorSnapshots,
        )
      : null;
  const race = competitionState(
    ch,
    state.todaySteps,
    true,
    now,
    state.competitorSnapshots,
  );
  const snap = state.competitorSnapshots[ch.id];
  const podium = podiumForChallenge(ch, standings, race, snap?.refreshedAt, now);

  return {
    challengeId: ch.id,
    challengeName: ch.name,
    todaySteps: state.todaySteps,
    targetSteps: mission.targetSteps,
    progress,
    yourRank: podium?.yourRank ?? 1,
    totalRacers: podium?.total ?? 1,
    refreshedAt: snap?.refreshedAt ?? state.lastSyncedAt,
    rivals: (podium?.entries ?? []).map((row) => ({
      name: row.name,
      steps: row.steps,
      rank: row.rank,
      isYou: row.isYou,
    })),
  };
}

let widgetModule: {
  default: {
    updateSnapshot: (props: Record<string, unknown>) => void;
    updateTimeline: (
      entries: { date: Date; props: Record<string, unknown> }[],
    ) => void;
  };
} | null = null;

function loadWidget() {
  if (widgetModule !== null) return widgetModule;
  if (Platform.OS !== "ios") {
    widgetModule = { default: { updateSnapshot: () => {}, updateTimeline: () => {} } };
    return widgetModule;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    widgetModule = require("../widgets/StakedStepsWidget");
  } catch {
    widgetModule = { default: { updateSnapshot: () => {}, updateTimeline: () => {} } };
  }
  return widgetModule;
}

export function syncWidgetData(state: StoreSlice, now = Date.now()): void {
  const payload = buildWidgetPayload(state, now);
  if (!payload) return;

  const widget = loadWidget()?.default;
  if (!widget) return;

  const props = {
    challengeName: payload.challengeName,
    todaySteps: payload.todaySteps,
    todayStepsLabel: steps(payload.todaySteps),
    targetSteps: payload.targetSteps,
    targetStepsLabel:
      payload.targetSteps > 0 ? steps(payload.targetSteps) : "—",
    progress: payload.progress,
    yourRank: payload.yourRank,
    totalRacers: payload.totalRacers,
    refreshedAt: payload.refreshedAt,
    rival1Name: payload.rivals[0]?.name ?? "",
    rival1Steps: payload.rivals[0]?.steps ?? 0,
    rival1Rank: payload.rivals[0]?.rank ?? 0,
    rival2Name: payload.rivals[1]?.name ?? "",
    rival2Steps: payload.rivals[1]?.steps ?? 0,
    rival2Rank: payload.rivals[1]?.rank ?? 0,
    rival3Name: payload.rivals[2]?.name ?? "",
    rival3Steps: payload.rivals[2]?.steps ?? 0,
    rival3Rank: payload.rivals[2]?.rank ?? 0,
    youInRival1: payload.rivals[0]?.isYou ?? false,
    youInRival2: payload.rivals[1]?.isYou ?? false,
    youInRival3: payload.rivals[2]?.isYou ?? false,
  };

  widget.updateSnapshot(props);

  const entries = Array.from({ length: 8 }, (_, i) => ({
    date: new Date(now + i * 30 * 60_000),
    props,
  }));
  widget.updateTimeline(entries);
}