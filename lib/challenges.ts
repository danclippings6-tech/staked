export type ChallengeFormat = "daily" | "race";

/** Survivor: one miss ends your run. Cumulative: track hit vs missed, stay in. */
export type DailyScoring = "survivor" | "cumulative";

export type InviteStatus = "pending" | "accepted";

export interface ChallengeParticipant {
  id: string;
  name: string;
  handle: string;
  color: string;
  stakeCents: number;
  /** Scheduled challenges — pending until they accept. */
  inviteStatus?: InviteStatus;
}

export interface Challenge {
  id: string;
  name: string;
  format: ChallengeFormat;
  stakeCents: number;
  status: "live" | "scheduled";
  participants?: ChallengeParticipant[];
  dailyTarget?: number;
  /** Daily only — survivor (default) or cumulative scoreboard. */
  dailyScoring?: DailyScoring;
  startedAt?: number;
  /** ISO date keys (YYYY-MM-DD) when the daily target was hit */
  hitDates?: string[];
  durationDays?: number;
  startsAt?: number;
  endsAt: number;
  /** When step counting begins for races (lock time). */
  countingFrom?: number;
  /** Steps already on the clock at lock time, per member. */
  stepBaselines?: Record<string, number>;
  /** Member ids who approved canceling — unanimous required when others are in. */
  cancelVotes?: string[];
}

export const FORMAT_META: Record<
  ChallengeFormat,
  { label: string; desc: string; rule: string }
> = {
  daily: {
    label: "Daily target",
    desc: "Hit the same step goal every day",
    rule: "Miss one day and you're out. Survivors split the pot.",
  },
  race: {
    label: "Step race",
    desc: "Most steps from the start until time runs out",
    rule: "Only steps after the race starts count. Highest total wins.",
  },
};

export const DAILY_SCORING_META: Record<
  DailyScoring,
  { label: string; desc: string; defaultName: string }
> = {
  survivor: {
    label: "Survivor",
    desc: "Hit the target every day. Miss once and you're out.",
    defaultName: "Survivor",
  },
  cumulative: {
    label: "Most days hit",
    desc: "Hit and miss days both count. Most days hit wins.",
    defaultName: "Most Days Hit",
  },
};

export function formatLabel(f: ChallengeFormat): string {
  return FORMAT_META[f].label;
}

const SEED_DAILY_SCORING: Record<string, DailyScoring> = {
  survivor: "survivor",
  daily: "survivor",
  month: "cumulative",
};

export function dailyScoringMode(ch: Challenge): DailyScoring {
  return ch.dailyScoring ?? SEED_DAILY_SCORING[ch.id] ?? "survivor";
}

/** Short label for cards and banners. */
export function dailyScoringLabel(ch: Challenge): string | null {
  if (ch.format !== "daily") return null;
  return dailyScoringMode(ch) === "survivor" ? "Miss = out" : "Most days hit";
}

export function isSurvivorDaily(ch: Challenge): boolean {
  return ch.format === "daily" && dailyScoringMode(ch) === "survivor";
}

export function endsAtTonight(from = Date.now()): number {
  const d = new Date(from);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
};

const eod = endsAtTonight;

export function endsAtForDaily(
  startedAt: number,
  durationDays: number,
): number {
  const end = new Date(startedAt);
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() + durationDays - 1);
  end.setHours(23, 59, 59, 999);
  return end.getTime();
}

export function defaultEndsAt(
  format: ChallengeFormat,
  startedAt = Date.now(),
  durationDays = 7,
): number {
  if (format === "race") {
    return startedAt + 24 * 3600_000;
  }
  return endsAtForDaily(startedAt, durationDays);
}

export function formatShortDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function scheduledRaceStart(daysFromNow: number, hour = 8): number {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
}

export type ChallengePhase = "scheduled" | "live" | "ended";

export function challengeStartsAt(ch: Challenge): number | undefined {
  if (ch.format === "daily") return ch.startedAt ?? ch.startsAt;
  if (ch.format === "race") {
    return ch.startsAt ?? ch.countingFrom;
  }
  return ch.startsAt;
}

/** Single source of truth for whether a challenge has started, is waiting, or finished. */
export function challengePhase(ch: Challenge, now = Date.now()): ChallengePhase {
  if (ch.endsAt <= now) return "ended";
  const start = challengeStartsAt(ch);
  if (start != null && now < start) return "scheduled";
  return "live";
}

export function isChallengeScheduled(
  ch: Challenge,
  now = Date.now(),
): boolean {
  return challengePhase(ch, now) === "scheduled";
}

export function isChallengeLive(ch: Challenge, now = Date.now()): boolean {
  return challengePhase(ch, now) === "live";
}

export function formatStartTime(ts: number): string {
  return new Date(ts).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function challengeSchedule(
  ch: Challenge,
  now = Date.now(),
): string {
  const start = challengeStartsAt(ch);
  if (isChallengeScheduled(ch, now) && start != null) {
    if (ch.format === "daily") {
      const days = ch.durationDays ?? 7;
      return `Starts ${formatStartTime(start)} · ${days} days · ends ${formatShortDate(ch.endsAt)}`;
    }
    return `Starts ${formatStartTime(start)}`;
  }
  if (ch.format === "daily") {
    const days = ch.durationDays ?? 7;
    return `${days} days · ends ${formatShortDate(ch.endsAt)}`;
  }
  if (ch.format === "race") {
    if (isChallengeScheduled(ch, now)) {
      return `Starts ${formatStartTime(ch.startsAt!)} · ends ${formatShortDate(ch.endsAt)}`;
    }
    return `Ends ${formatShortDate(ch.endsAt)}`;
  }
  return `Ends ${formatShortDate(ch.endsAt)}`;
}

export function defaultName(
  format: ChallengeFormat,
  target?: number,
  durationDays?: number,
  opponentName?: string,
  dailyScoring: DailyScoring = "survivor",
): string {
  switch (format) {
    case "daily": {
      const base = DAILY_SCORING_META[dailyScoring].defaultName;
      if (target && durationDays) {
        return `${base} · ${durationDays}d ${(target / 1000).toFixed(0)}k`;
      }
      return base;
    }
    case "race":
      return "Step Race";
  }
}

export function potCents(ch: Challenge): number {
  const others = ch.participants?.reduce((sum, p) => sum + p.stakeCents, 0) ?? 0;
  return ch.stakeCents + others;
}

export function missCopy(format: ChallengeFormat): string {
  if (format === "daily") return "Miss a day and you're out.";
  return "Only steps after the race starts count toward your total.";
}

export function dailyRuleCopy(ch: Challenge): string {
  if (ch.format !== "daily") return missCopy(ch.format);
  return dailyScoringMode(ch) === "survivor"
    ? "Hit the target every day. Miss once and you're out."
    : "Hit days and misses both count. Most days hit wins.";
}