import type { Challenge } from "./challenges";
import type { DailyStandingStatus } from "./dailyStandings";

export const COMPETITOR_REFRESH_MS = 30 * 60_000;

export interface MemberStepSnapshot {
  todaySteps: number;
  daysHit: number;
  status: DailyStandingStatus;
}

export interface CompetitorSnapshot {
  refreshedAt: number;
  members: Record<string, MemberStepSnapshot>;
}

const BASE_DEMO: Record<
  string,
  Record<string, { todaySteps: number; daysHit: number; status: DailyStandingStatus }>
> = {
  survivor: {
    pat: { todaySteps: 10_420, daysHit: 4, status: "hit" },
    sebastian: { todaySteps: 7900, daysHit: 3, status: "active" },
    matt: { todaySteps: 0, daysHit: 1, status: "out" },
  },
  daily: {
    pat: { todaySteps: 10_420, daysHit: 4, status: "hit" },
    sebastian: { todaySteps: 7900, daysHit: 3, status: "active" },
    matt: { todaySteps: 0, daysHit: 1, status: "out" },
  },
  month: {
    pat: { todaySteps: 12_400, daysHit: 10, status: "hit" },
    sebastian: { todaySteps: 9800, daysHit: 9, status: "active" },
    matt: { todaySteps: 6200, daysHit: 5, status: "active" },
  },
  sprint: {
    pat: { todaySteps: 5240, daysHit: 0, status: "active" },
    sebastian: { todaySteps: 4100, daysHit: 0, status: "active" },
    matt: { todaySteps: 3840, daysHit: 0, status: "active" },
  },
};

function refreshBucket(now: number): number {
  return Math.floor(now / COMPETITOR_REFRESH_MS);
}

function hashSeed(parts: string[]): number {
  let h = 0;
  for (const part of parts) {
    for (const ch of part) {
      h = (h * 31 + ch.charCodeAt(0)) | 0;
    }
  }
  return Math.abs(h);
}

function jitterSteps(
  base: number,
  challengeId: string,
  memberId: string,
  bucket: number,
): number {
  const h = hashSeed([challengeId, memberId, String(bucket)]);
  const spread = 900 + (h % 700);
  const sign = h % 2 === 0 ? 1 : -1;
  return Math.max(0, base + sign * spread);
}

function fallbackMember(
  challengeId: string,
  memberId: string,
  index: number,
  bucket: number,
): MemberStepSnapshot {
  const base = 4500 + index * 900;
  return {
    todaySteps: jitterSteps(base, challengeId, memberId, bucket),
    daysHit: Math.max(0, 2 + index),
    status: "active",
  };
}

export function baseDemoFor(
  challengeId: string,
  participantId: string,
  index: number,
): MemberStepSnapshot {
  const hit = BASE_DEMO[challengeId]?.[participantId];
  if (hit) return hit;
  return fallbackMember(challengeId, participantId, index, 0);
}

export function buildCompetitorSnapshot(
  ch: Challenge,
  now = Date.now(),
): CompetitorSnapshot | null {
  const roster = ch.participants ?? [];
  if (roster.length === 0) return null;

  const bucket = refreshBucket(now);
  const members: Record<string, MemberStepSnapshot> = {};

  roster.forEach((member, index) => {
    const base = baseDemoFor(ch.id, member.id, index);
    members[member.id] = {
      todaySteps:
        base.status === "out"
          ? base.todaySteps
          : jitterSteps(base.todaySteps, ch.id, member.id, bucket),
      daysHit: base.daysHit,
      status: base.status,
    };
  });

  return { refreshedAt: now, members };
}

export function snapshotForMember(
  snapshots: Record<string, CompetitorSnapshot>,
  challengeId: string,
  memberId: string,
  index: number,
): MemberStepSnapshot {
  const snap = snapshots[challengeId]?.members[memberId];
  if (snap) return snap;
  return baseDemoFor(challengeId, memberId, index);
}

export function needsCompetitorRefresh(
  snapshots: Record<string, CompetitorSnapshot>,
  challengeId: string,
  now = Date.now(),
): boolean {
  const snap = snapshots[challengeId];
  if (!snap) return true;
  return now - snap.refreshedAt >= COMPETITOR_REFRESH_MS;
}

export function refreshAllCompetitorSnapshots(
  challenges: Challenge[],
  existing: Record<string, CompetitorSnapshot>,
  now = Date.now(),
  force = false,
): Record<string, CompetitorSnapshot> {
  const next = { ...existing };
  for (const ch of challenges) {
    if (!force && !needsCompetitorRefresh(next, ch.id, now)) continue;
    const snap = buildCompetitorSnapshot(ch, now);
    if (snap) next[ch.id] = snap;
  }
  return next;
}