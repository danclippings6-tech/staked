import { create } from "zustand";
import type { Challenge, ChallengeFormat, DailyScoring } from "./challenges";
import {
  challengePhase,
  type ChallengeParticipant,
  defaultEndsAt,
  defaultName,
  endsAtForDaily,
  isChallengeScheduled,
  dailyRuleCopy,
  scheduledRaceStart,
} from "./challenges";
import type { Mission } from "./mission";
import { dailyStartMs, dateKey, dayStart } from "./dailyProgress";
import { syncHealthSteps, type HealthSource } from "./health";
import {
  buildDemoStepHistory,
  type StepHistory,
} from "./stepHistory";
import {
  allMembersApprovedCancel,
  challengeMemberIds,
  isDemoChallenge,
} from "./challengeLifecycle";
import { participantsFromIds } from "./friends";
import type { ChallengeMessage } from "./chat";
import {
  buildInitialChatReadAt,
  buildSeedMessages,
  latestMessageAt,
} from "./chat";
import {
  buildDefaultProfiles,
  type UserProfile,
  ME_ID,
} from "./profile";
import {
  COMPETITOR_REFRESH_MS,
  refreshAllCompetitorSnapshots,
  type CompetitorSnapshot,
} from "./competitorSnapshots";
import { syncWidgetData } from "./widgetSync";

const eod = (now = Date.now()) => {
  const d = new Date(now);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
};

const survivorStart = dayStart(Date.now() - 3 * 86_400_000);
const monthStart = dayStart(Date.now() - 11 * 86_400_000);
const sprintStart = scheduledRaceStart(1, 8);

const seed: Challenge[] = [
  {
    id: "survivor",
    name: "Survivor",
    format: "daily",
    dailyScoring: "survivor",
    stakeCents: 2500,
    status: "live",
    dailyTarget: 10_000,
    startedAt: survivorStart,
    hitDates: [
      dateKey(survivorStart),
      dateKey(survivorStart + 86_400_000),
      dateKey(survivorStart + 2 * 86_400_000),
    ],
    durationDays: 7,
    participants: participantsFromIds(["pat", "sebastian", "matt"], 2500),
    endsAt: endsAtForDaily(survivorStart, 7),
  },
  {
    id: "month",
    name: "Most Days Hit",
    format: "daily",
    dailyScoring: "cumulative",
    stakeCents: 2500,
    status: "live",
    dailyTarget: 12_000,
    startedAt: monthStart,
    hitDates: Array.from({ length: 10 }, (_, i) =>
      i === 5 ? null : dateKey(monthStart + i * 86_400_000),
    ).filter((d): d is string => d != null),
    durationDays: 30,
    participants: participantsFromIds(["pat", "sebastian"], 2500),
    endsAt: endsAtForDaily(monthStart, 30),
  },
  {
    id: "sprint",
    name: "Saturday Sprint",
    format: "race",
    stakeCents: 500,
    status: "scheduled",
    participants: participantsFromIds(
      ["pat", "sebastian", "matt"],
      500,
      "accepted",
    ),
    startsAt: sprintStart,
    countingFrom: sprintStart,
    stepBaselines: {},
    endsAt: sprintStart + 24 * 3600_000,
  },
];

export function missionFromChallenge(
  ch: Challenge,
  todaySteps: number,
  lastSyncedAt: number,
  now = Date.now(),
): Mission {
  const isDaily = ch.format === "daily";
  const scheduled = isChallengeScheduled(ch, now);
  const dailyStart = ch.startedAt ?? ch.startsAt ?? now;
  return {
    challengeId: ch.id,
    potLabel: ch.name,
    format: ch.format,
    targetSteps: isDaily ? (ch.dailyTarget ?? 10_000) : 0,
    todaySteps,
    stakeCents: ch.stakeCents,
    deadlineMs: isDaily
      ? scheduled
        ? Math.max(0, dailyStart - now)
        : eod(now) - now
      : scheduled
        ? Math.max(0, (ch.startsAt ?? ch.countingFrom ?? now) - now)
        : Math.max(0, ch.endsAt - now),
    dayElapsedMs: now - dayStart(now),
    lastSyncedAt,
    startsAt: ch.startsAt,
    isScheduled: scheduled,
    missRule: dailyRuleCopy(ch),
  };
}

interface AppStore {
  todaySteps: number;
  lastSyncedAt: number;
  stepHistory: StepHistory;
  healthSource: HealthSource;
  challenges: Challenge[];
  homeChallengeId: string;
  competitorSnapshots: Record<string, CompetitorSnapshot>;
  profiles: Record<string, UserProfile>;
  messages: Record<string, ChallengeMessage[]>;
  chatReadAt: Record<string, number>;

  refreshSteps: (opts?: { force?: boolean }) => Promise<void>;
  refreshCompetitors: (opts?: { force?: boolean }) => void;
  setHomeChallenge: (id: string) => void;
  updateProfile: (
    userId: string,
    patch: Partial<
      Pick<UserProfile, "name" | "handle" | "bio" | "avatarUri" | "bannerUri">
    >,
  ) => void;
  sendMessage: (challengeId: string, body: string) => void;
  markChatRead: (challengeId: string) => void;
  updateChallengeInvites: (
    challengeId: string,
    participants: ChallengeParticipant[],
  ) => void;
  removeChallenge: (id: string) => void;
  voteToCancelChallenge: (id: string) => void;
  addChallenge: (input: {
    format: ChallengeFormat;
    stakeCents: number;
    dailyScoring?: DailyScoring;
    dailyTarget?: number;
    durationDays?: number;
    startsInDays?: number;
    startsAt?: number;
    endsAt?: number;
    participantIds?: string[];
    participants?: import("./challenges").ChallengeParticipant[];
    startsNow?: boolean;
    name?: string;
  }) => string;
}

export const useStore = create<AppStore>((set, get) => ({
  todaySteps: 6002,
  lastSyncedAt: Date.now() - 10 * 60_000,
  stepHistory: buildDemoStepHistory(survivorStart, monthStart),
  healthSource: "demo",
  challenges: seed,
  homeChallengeId: "survivor",
  competitorSnapshots: refreshAllCompetitorSnapshots(seed, {}, Date.now(), true),
  profiles: buildDefaultProfiles(),
  messages: buildSeedMessages(seed),
  chatReadAt: buildInitialChatReadAt(buildSeedMessages(seed)),

  refreshCompetitors: (opts) => {
    const state = get();
    const now = Date.now();
    if (
      !opts?.force &&
      Object.values(state.competitorSnapshots).every(
        (snap) => now - snap.refreshedAt < COMPETITOR_REFRESH_MS,
      )
    ) {
      return;
    }
    const competitorSnapshots = refreshAllCompetitorSnapshots(
      state.challenges,
      state.competitorSnapshots,
      now,
      opts?.force,
    );
    set({ competitorSnapshots });
    syncWidgetData(get());
  },

  refreshSteps: async (opts) => {
    const MIN_SYNC_MS = 3 * 60_000;
    const state = get();
    if (!opts?.force && Date.now() - state.lastSyncedAt < MIN_SYNC_MS) return;

    const now = Date.now();
    const result = await syncHealthSteps(
      state.challenges,
      state.stepHistory,
      state.todaySteps,
      now,
    );

    if (!result.synced) {
      set((s) => {
        if (!opts?.force && Date.now() - s.lastSyncedAt < MIN_SYNC_MS) return s;
        return {
          todaySteps: s.todaySteps + Math.floor(6 + Math.random() * 10),
          lastSyncedAt: Date.now(),
        };
      });
      return;
    }

    set({
      todaySteps: result.todaySteps,
      stepHistory: result.stepHistory,
      healthSource: result.source,
      lastSyncedAt: now,
    });
    syncWidgetData(get());
  },

  setHomeChallenge: (id) => {
    set({ homeChallengeId: id });
    syncWidgetData(get());
  },

  updateProfile: (userId, patch) =>
    set((s) => {
      const cur = s.profiles[userId];
      if (!cur) return s;
      return {
        profiles: {
          ...s.profiles,
          [userId]: { ...cur, ...patch },
        },
      };
    }),

  updateChallengeInvites: (challengeId, participants) =>
    set((s) => {
      const ch = s.challenges.find((c) => c.id === challengeId);
      if (!ch || !isChallengeScheduled(ch)) return s;
      const roster = participants.map((p) => ({
        ...p,
        stakeCents: ch.stakeCents,
      }));
      return {
        challenges: s.challenges.map((c) =>
          c.id === challengeId ? { ...c, participants: roster } : c,
        ),
      };
    }),

  markChatRead: (challengeId) =>
    set((s) => {
      const msgs = s.messages[challengeId] ?? [];
      const latest = latestMessageAt(msgs);
      const cur = s.chatReadAt[challengeId] ?? 0;
      if (latest <= cur) return s;
      return {
        chatReadAt: { ...s.chatReadAt, [challengeId]: latest },
      };
    }),

  sendMessage: (challengeId, body) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    const state = get();
    const ch = state.challenges.find((c) => c.id === challengeId);
    const target =
      ch?.format === "daily" ? (ch.dailyTarget ?? 10_000) : 10_000;
    const msg: ChallengeMessage = {
      id: `msg-${Date.now()}`,
      challengeId,
      userId: ME_ID,
      body: trimmed,
      sentAt: Date.now(),
      stepsAtSend: state.todaySteps,
      targetSteps: target,
    };
    set((s) => ({
      messages: {
        ...s.messages,
        [challengeId]: [...(s.messages[challengeId] ?? []), msg],
      },
    }));
  },

  removeChallenge: (id) =>
    set((s) => {
      const next = s.challenges.filter((c) => c.id !== id);
      if (next.length === s.challenges.length) return s;
      const homeChallengeId =
        s.homeChallengeId === id ? (next[0]?.id ?? s.homeChallengeId) : s.homeChallengeId;
      return { challenges: next, homeChallengeId };
    }),

  voteToCancelChallenge: (id) =>
    set((s) => {
      const ch = s.challenges.find((c) => c.id === id);
      if (!ch) return s;

      const votes = [...new Set([...(ch.cancelVotes ?? []), ME_ID])];
      let nextCh: Challenge = { ...ch, cancelVotes: votes };

      const tryFinish = (c: Challenge) => {
        if (!allMembersApprovedCancel(c)) return null;
        return s.challenges.filter((x) => x.id !== id);
      };

      let challenges = tryFinish(nextCh);

      if (!challenges && isDemoChallenge(ch) && challengePhase(ch) === "scheduled") {
        const allVotes = [...new Set([...votes, ...challengeMemberIds(ch)])];
        nextCh = { ...ch, cancelVotes: allVotes };
        challenges = tryFinish(nextCh);
      }

      if (challenges) {
        const homeChallengeId =
          s.homeChallengeId === id
            ? (challenges[0]?.id ?? s.homeChallengeId)
            : s.homeChallengeId;
        return { challenges, homeChallengeId };
      }

      return {
        challenges: s.challenges.map((c) => (c.id === id ? nextCh : c)),
      };
    }),

  addChallenge: (input) => {
    const id = `ch-${Date.now()}`;
    const now = Date.now();
    const durationDays = input.durationDays ?? 7;
    let participants = input.participants?.length
      ? input.participants
      : input.participantIds?.length
        ? participantsFromIds(input.participantIds, input.stakeCents)
        : undefined;

    const dailyStartsNow = input.format === "daily" && input.startsNow !== false;
    const dailyStartedAt =
      input.format === "daily"
        ? dailyStartsNow
          ? dayStart(now)
          : dayStart(input.startsAt ?? scheduledRaceStart(1))
        : undefined;

    const battleStartsNow =
      input.format === "race" && input.startsNow !== false;

    let battleStartMs: number | undefined;
    let battleEndMs: number | undefined;
    let countingFrom: number | undefined;
    let stepBaselines: Record<string, number> | undefined;

    if (input.format === "race") {
      battleStartMs = battleStartsNow
        ? now
        : input.startsAt ?? scheduledRaceStart(input.startsInDays ?? 1);
      battleEndMs =
        input.endsAt ??
        (battleStartsNow
          ? now + 24 * 3600_000
          : battleStartMs + 24 * 3600_000);
      countingFrom = battleStartMs;
      if (battleStartsNow) {
        stepBaselines = { [ME_ID]: get().todaySteps };
      }
    }

    const scheduled =
      input.format === "race"
        ? !battleStartsNow && !!battleStartMs && battleStartMs > now
        : input.format === "daily"
          ? !!dailyStartedAt && dailyStartedAt > now
          : false;

    if (participants?.length) {
      participants = participants.map((p) => ({
        ...p,
        stakeCents: input.stakeCents,
        ...(scheduled ? { inviteStatus: p.inviteStatus ?? ("pending" as const) } : {}),
      }));
    }

    const ch: Challenge = {
      id,
      name:
        input.name?.trim() ||
        defaultName(
          input.format,
          input.dailyTarget,
          input.durationDays,
          participants?.[0]?.name,
          input.dailyScoring ?? "survivor",
        ),
      format: input.format,
      stakeCents: input.stakeCents,
      participants,
      status: scheduled ? "scheduled" : "live",
      dailyScoring:
        input.format === "daily" ? (input.dailyScoring ?? "survivor") : undefined,
      dailyTarget: input.format === "daily" ? (input.dailyTarget ?? 10_000) : undefined,
      startedAt: dailyStartedAt,
      hitDates: input.format === "daily" ? [] : undefined,
      durationDays: input.format === "daily" ? durationDays : undefined,
      startsAt:
        input.format === "race"
          ? battleStartsNow
            ? undefined
            : battleStartMs
          : input.format === "daily" && dailyStartedAt && dailyStartedAt > now
            ? dailyStartedAt
            : undefined,
      countingFrom: input.format === "race" ? countingFrom : undefined,
      stepBaselines: input.format === "race" ? stepBaselines : undefined,
      endsAt:
        input.format === "daily" && dailyStartedAt
          ? endsAtForDaily(dailyStartedAt, durationDays)
          : input.format === "race" && battleEndMs
            ? battleEndMs
            : defaultEndsAt(input.format, now),
    };
    set((s) => {
      const challenges = [ch, ...s.challenges];
      const competitorSnapshots = refreshAllCompetitorSnapshots(
        challenges,
        s.competitorSnapshots,
        now,
        true,
      );
      return {
      challenges,
      homeChallengeId: id,
      competitorSnapshots,
      messages:
        ch.format === "daily"
          ? {
              ...s.messages,
              [id]: [],
            }
          : s.messages,
      chatReadAt:
        ch.format === "daily"
          ? { ...s.chatReadAt, [id]: Date.now() }
          : s.chatReadAt,
    };
    });
    syncWidgetData(get());
    return id;
  },
}));

export function selectHomeChallenge(
  challenges: Challenge[],
  homeChallengeId: string,
): Challenge {
  return challenges.find((c) => c.id === homeChallengeId) ?? challenges[0]!;
}