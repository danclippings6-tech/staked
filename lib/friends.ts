import type { ChallengeParticipant, InviteStatus } from "./challenges";

export interface Friend {
  id: string;
  name: string;
  handle: string;
  color: string;
}

const FRIEND_COLORS = [
  "#60A5FA",
  "#A78BFA",
  "#F472B6",
  "#34D399",
  "#FBBF24",
  "#F87171",
  "#818CF8",
  "#2DD4BF",
  "#FB923C",
  "#E879F9",
] as const;

export const FRIEND_ROSTER: Friend[] = [
  { id: "pat", name: "Pat", handle: "@pat", color: FRIEND_COLORS[0] },
  { id: "sebastian", name: "Sebastian", handle: "@sebastian", color: FRIEND_COLORS[1] },
  { id: "matt", name: "Matt", handle: "@matt", color: FRIEND_COLORS[2] },
  { id: "james", name: "James", handle: "@james", color: FRIEND_COLORS[3] },
  { id: "olivia", name: "Olivia", handle: "@olivia", color: FRIEND_COLORS[4] },
  { id: "noah", name: "Noah", handle: "@noah", color: FRIEND_COLORS[5] },
  { id: "emma", name: "Emma", handle: "@emma", color: FRIEND_COLORS[6] },
  { id: "liam", name: "Liam", handle: "@liam", color: FRIEND_COLORS[7] },
  { id: "ava", name: "Ava", handle: "@ava", color: FRIEND_COLORS[8] },
  { id: "ethan", name: "Ethan", handle: "@ethan", color: FRIEND_COLORS[9] },
  { id: "sophia", name: "Sophia", handle: "@sophia", color: FRIEND_COLORS[0] },
  { id: "mason", name: "Mason", handle: "@mason", color: FRIEND_COLORS[1] },
  { id: "isabella", name: "Isabella", handle: "@isabella", color: FRIEND_COLORS[2] },
  { id: "lucas", name: "Lucas", handle: "@lucas", color: FRIEND_COLORS[3] },
  { id: "mia", name: "Mia", handle: "@mia", color: FRIEND_COLORS[4] },
  { id: "jackson", name: "Jackson", handle: "@jackson", color: FRIEND_COLORS[5] },
  { id: "charlotte", name: "Charlotte", handle: "@charlotte", color: FRIEND_COLORS[6] },
  { id: "aiden", name: "Aiden", handle: "@aiden", color: FRIEND_COLORS[7] },
  { id: "amelia", name: "Amelia", handle: "@amelia", color: FRIEND_COLORS[8] },
  { id: "logan", name: "Logan", handle: "@logan", color: FRIEND_COLORS[9] },
];

const EXTRA_COLORS = [...FRIEND_COLORS];

export function friendById(id: string): Friend | undefined {
  return FRIEND_ROSTER.find((f) => f.id === id);
}

export function friendByHandle(handle: string): Friend | undefined {
  const h = normalizeHandle(handle);
  return FRIEND_ROSTER.find((f) => f.handle === h);
}

export function normalizeHandle(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return "";
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

export function displayNameFromHandle(handle: string): string {
  const core = handle.replace(/^@/, "");
  if (!core) return "Friend";
  return core.charAt(0).toUpperCase() + core.slice(1);
}

export function filterFriends(query: string): Friend[] {
  const core = query.trim().toLowerCase().replace(/^@/, "");
  if (!core) return FRIEND_ROSTER;
  return FRIEND_ROSTER.filter(
    (f) =>
      f.name.toLowerCase().includes(core) ||
      f.handle.slice(1).includes(core) ||
      f.id.includes(core),
  );
}

export function participantFromHandle(
  raw: string,
  stakeCents: number,
  index = 0,
): ChallengeParticipant | null {
  const handle = normalizeHandle(raw);
  if (!handle || handle.length < 2) return null;

  const known = friendByHandle(handle);
  if (known) {
    return {
      id: known.id,
      name: known.name,
      handle: known.handle,
      color: known.color,
      stakeCents,
    };
  }

  const slug = handle.slice(1).replace(/[^a-z0-9]/g, "") || "friend";
  return {
    id: `invite-${slug}-${index}`,
    name: displayNameFromHandle(handle),
    handle,
    color: EXTRA_COLORS[index % EXTRA_COLORS.length]!,
    stakeCents,
  };
}

export function friendToParticipant(
  friend: Friend,
  stakeCents: number,
): ChallengeParticipant {
  return {
    id: friend.id,
    name: friend.name,
    handle: friend.handle,
    color: friend.color,
    stakeCents,
  };
}

export function participantsFromIds(
  ids: string[],
  stakeCents: number,
  inviteStatus?: InviteStatus,
): ChallengeParticipant[] {
  return ids
    .map((id) => friendById(id))
    .filter((f): f is Friend => f != null)
    .map((f) => ({
      id: f.id,
      name: f.name,
      handle: f.handle,
      color: f.color,
      stakeCents,
      ...(inviteStatus ? { inviteStatus } : {}),
    }));
}