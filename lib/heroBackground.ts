import { c } from "./theme";

export type HeroBgVariant =
  | "gradient"
  | "flat"
  | "spotlight"
  | "mesh"
  | "glass"
  | "vignette";

export type HeroBgState = "done" | "closing" | "pace" | "behind";

export const HERO_BG_VARIANTS: HeroBgVariant[] = [
  "gradient",
  "flat",
  "spotlight",
  "mesh",
  "glass",
  "vignette",
];

export const HERO_BG_LABELS: Record<HeroBgVariant, string> = {
  gradient: "Gradient wash",
  flat: "Flat card",
  spotlight: "Spotlight",
  mesh: "Color mesh",
  glass: "Frosted glass",
  vignette: "Vignette",
};

export function heroBgState({
  done,
  closing,
  onPace,
}: {
  done: boolean;
  closing: boolean;
  onPace: boolean;
}): HeroBgState {
  if (done) return "done";
  if (closing) return "closing";
  if (onPace) return "pace";
  return "behind";
}

type HeroBackground = {
  colors: readonly [string, string, string] | null;
  locations: readonly [number, number, number];
  solid: string | null;
  glow: string | null;
  borderColor: string;
};

const stateTint = {
  done: {
    top: "rgba(74, 222, 128, 0.16)",
    mid: "rgba(16, 20, 18, 0.96)",
    glow: "rgba(74, 222, 128, 0.07)",
    border: "rgba(74, 222, 128, 0.28)",
  },
  closing: {
    top: "rgba(74, 222, 128, 0.1)",
    mid: "rgba(16, 20, 18, 0.97)",
    glow: "rgba(74, 222, 128, 0.06)",
    border: "rgba(74, 222, 128, 0.22)",
  },
  pace: {
    top: c.paceDim,
    mid: "rgba(14, 16, 22, 0.97)",
    glow: c.paceGlow,
    border: "rgba(147, 197, 253, 0.2)",
  },
  behind: {
    top: "rgba(255, 255, 255, 0.03)",
    mid: "rgba(14, 14, 16, 0.98)",
    glow: "rgba(255, 255, 255, 0.025)",
    border: c.borderSubtle,
  },
} as const;

export function resolveHeroBackground(
  variant: HeroBgVariant,
  state: HeroBgState,
): HeroBackground {
  const tint = stateTint[state];

  switch (variant) {
    case "flat":
      return {
        colors: null,
        locations: [0, 0.5, 1],
        solid: c.surface,
        glow: null,
        borderColor: tint.border,
      };

    case "spotlight":
      return {
        colors: [tint.top, tint.mid, c.surface] as const,
        locations: [0, 0.35, 1],
        solid: null,
        glow:
          state === "done" || state === "closing"
            ? "rgba(74, 222, 128, 0.14)"
            : state === "pace"
              ? "rgba(147, 197, 253, 0.12)"
              : "rgba(255, 255, 255, 0.05)",
        borderColor: tint.border,
      };

    case "mesh":
      return {
        colors:
          state === "done" || state === "closing"
            ? (["rgba(74, 222, 128, 0.12)", "rgba(16, 22, 18, 0.94)", c.surface] as const)
            : state === "pace"
              ? (["rgba(147, 197, 253, 0.14)", "rgba(12, 16, 24, 0.94)", c.surface] as const)
              : (["rgba(120, 120, 130, 0.08)", "rgba(14, 14, 18, 0.96)", c.surface] as const),
        locations: [0, 0.42, 1],
        solid: null,
        glow:
          state === "pace"
            ? "rgba(96, 165, 250, 0.08)"
            : state === "behind"
              ? "rgba(161, 161, 170, 0.05)"
              : "rgba(74, 222, 128, 0.09)",
        borderColor: tint.border,
      };

    case "glass":
      return {
        colors: [
          "rgba(255, 255, 255, 0.06)",
          "rgba(19, 19, 22, 0.72)",
          "rgba(19, 19, 22, 0.88)",
        ] as const,
        locations: [0, 0.4, 1],
        solid: null,
        glow: tint.glow,
        borderColor:
          state === "behind"
            ? "rgba(255, 255, 255, 0.1)"
            : tint.border,
      };

    case "vignette":
      return {
        colors: [
          "rgba(0, 0, 0, 0.35)",
          tint.mid,
          c.surface,
        ] as const,
        locations: [0, 0.55, 1],
        solid: null,
        glow: tint.glow,
        borderColor: c.border,
      };

    case "gradient":
    default:
      return {
        colors: [tint.top, tint.mid, c.surface] as const,
        locations: [0, 0.45, 1],
        solid: null,
        glow: tint.glow,
        borderColor: tint.border,
      };
  }
}

export function nextHeroBgVariant(current: HeroBgVariant): HeroBgVariant {
  const i = HERO_BG_VARIANTS.indexOf(current);
  return HERO_BG_VARIANTS[(i + 1) % HERO_BG_VARIANTS.length] ?? "gradient";
}