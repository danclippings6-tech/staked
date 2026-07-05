import { ME_ID } from "./profile";

export { ME_ID };

/** @deprecated Use profiles from store — id constant only. */
export const CURRENT_USER = {
  id: ME_ID,
  name: "Daniel",
  handle: "@daniel",
  color: "#FAFAFA",
} as const;

export function memberInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
}