export const c = {
  bg: "#070708",
  surface: "#131316",
  surfaceElevated: "#1A1A1F",
  surfaceMuted: "#0E0E11",
  border: "#252528",
  borderSubtle: "#1C1C20",
  borderFocus: "rgba(250,250,250,0.22)",
  text: "#FAFAFA",
  secondary: "#A1A1AA",
  tertiary: "#8B8B94",
  muted: "#6B6B74",
  accent: "#E4E4E7",
  progress: "#FAFAFA",
  progressTrack: "#222226",
  ringTrack: "rgba(255, 255, 255, 0.16)",
  ringTrackBorder: "rgba(255, 255, 255, 0.1)",
  ringFill: "#E4E4E7",
  ringGap: "#FAFAFA",
  pace: "#93C5FD",
  paceDim: "rgba(147, 197, 253, 0.1)",
  paceGlow: "rgba(147, 197, 253, 0.06)",
  stake: "#F4F4F5",
  danger: "#F87171",
  success: "#4ADE80",
  successDim: "rgba(74, 222, 128, 0.14)",
  successMuted: "rgba(74, 222, 128, 0.35)",
  warning: "#FCD34D",
  gold: "#FBBF24",
  goldDim: "rgba(251, 191, 36, 0.1)",
  goldBorder: "rgba(251, 191, 36, 0.2)",
  goldMuted: "rgba(251, 191, 36, 0.55)",
  unread: "#60A5FA",
  chatBubble: "#3B82F6",
  chatBubbleText: "#FFFFFF",
} as const;

export const r = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 100,
} as const;

export const s = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

/**
 * Type scale — big stat for the hero number only; body 17 for readable
 * primary copy; caption/label for chrome so lists don't feel blown up.
 */
export const t = {
  stat: { fontSize: 52, fontWeight: "200" as const, letterSpacing: -2.2 },
  display: { fontSize: 44, fontWeight: "300" as const, letterSpacing: -1.2 },
  hero: { fontSize: 22, fontWeight: "600" as const, letterSpacing: -0.3 },
  body: { fontSize: 17, fontWeight: "400" as const, lineHeight: 24 },
  small: { fontSize: 15, fontWeight: "400" as const, lineHeight: 21 },
  caption: { fontSize: 14, fontWeight: "500" as const, lineHeight: 19 },
  label: { fontSize: 13, fontWeight: "600" as const, letterSpacing: 0.5 },
};