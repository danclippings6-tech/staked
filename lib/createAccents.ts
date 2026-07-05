import type { Challenge } from "./challenges";
import { dailyScoringMode } from "./challenges";
import { c } from "./theme";

export type CreateAccentKey =
  | "survivor"
  | "cumulative"
  | "race"
  | "stake"
  | "crew"
  | "steps";

export interface CreateAccent {
  color: string;
  dim: string;
  border: string;
  glow: string;
  gradient: readonly [string, string, string];
}

export const CREATE_ACCENTS: Record<CreateAccentKey, CreateAccent> = {
  survivor: {
    color: c.success,
    dim: c.successDim,
    border: c.successMuted,
    glow: "rgba(74, 222, 128, 0.1)",
    gradient: ["#0C1612", "#101416", c.surface],
  },
  cumulative: {
    color: c.pace,
    dim: c.paceDim,
    border: "rgba(147, 197, 253, 0.35)",
    glow: c.paceGlow,
    gradient: ["#0E1218", "#101416", c.surface],
  },
  race: {
    color: c.gold,
    dim: c.goldDim,
    border: c.goldBorder,
    glow: "rgba(251, 191, 36, 0.1)",
    gradient: ["#16120E", "#121216", c.surface],
  },
  stake: {
    color: c.gold,
    dim: c.goldDim,
    border: c.goldBorder,
    glow: "rgba(251, 191, 36, 0.08)",
    gradient: ["#16120E", "#121216", c.surface],
  },
  crew: {
    color: c.unread,
    dim: "rgba(96, 165, 250, 0.14)",
    border: "rgba(96, 165, 250, 0.32)",
    glow: "rgba(96, 165, 250, 0.08)",
    gradient: ["#0E1218", "#101416", c.surface],
  },
  steps: {
    color: c.pace,
    dim: c.paceDim,
    border: "rgba(147, 197, 253, 0.35)",
    glow: c.paceGlow,
    gradient: ["#0E1218", "#101416", c.surface],
  },
};

/** Money-only UI (stake chips, pot pills). */
export const STAKE_ACCENT = CREATE_ACCENTS.stake;

export function previewAccent(
  format: "daily" | "race",
  dailyScoring: "survivor" | "cumulative",
): CreateAccent {
  if (format === "race") return CREATE_ACCENTS.race;
  return dailyScoring === "survivor"
    ? CREATE_ACCENTS.survivor
    : CREATE_ACCENTS.cumulative;
}

export function challengeAccent(ch: Challenge): CreateAccent {
  if (ch.format === "race") return CREATE_ACCENTS.race;
  return dailyScoringMode(ch) === "survivor"
    ? CREATE_ACCENTS.survivor
    : CREATE_ACCENTS.cumulative;
}