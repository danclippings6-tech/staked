import { FRIEND_ROSTER } from "./friends";

export const ME_ID = "you";

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  color: string;
  bio: string;
  avatarUri: string | null;
  bannerUri: string | null;
}

export function buildDefaultProfiles(): Record<string, UserProfile> {
  const map: Record<string, UserProfile> = {
    [ME_ID]: {
      id: ME_ID,
      name: "Daniel",
      handle: "@daniel",
      color: "#FAFAFA",
      bio: "",
      avatarUri: null,
      bannerUri: null,
    },
  };
  for (const f of FRIEND_ROSTER) {
    map[f.id] = {
      id: f.id,
      name: f.name,
      handle: f.handle,
      color: f.color,
      bio: "",
      avatarUri: null,
      bannerUri: null,
    };
  }
  return map;
}
export function profileFor(
  profiles: Record<string, UserProfile>,
  id: string,
): UserProfile | undefined {
  return profiles[id];
}