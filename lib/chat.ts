import { chartSteps } from "./format";
import { ME_ID } from "./profile";

export interface ChallengeMessage {
  id: string;
  challengeId: string;
  userId: string;
  body: string;
  sentAt: number;
  stepsAtSend: number;
  targetSteps: number;
}

export function messageStamp(msg: ChallengeMessage): string {
  const time = formatMessageTime(msg.sentAt);
  const stepLabel = chartSteps(msg.stepsAtSend);
  return `${time} · ${stepLabel}`;
}

export function latestMessageAt(messages: ChallengeMessage[]): number {
  return messages.reduce((max, m) => Math.max(max, m.sentAt), 0);
}

export function unreadMessageCount(
  messages: ChallengeMessage[],
  readAt = 0,
  meId = ME_ID,
): number {
  return messages.filter((m) => m.userId !== meId && m.sentAt > readAt).length;
}

export function buildInitialChatReadAt(
  messages: Record<string, ChallengeMessage[]>,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, msgs] of Object.entries(messages)) {
    out[id] = latestMessageAt(msgs);
  }
  return out;
}

export function formatMessageTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function buildSeedMessages(
  challenges: Array<{ id: string; format: string }>,
  now = Date.now(),
): Record<string, ChallengeMessage[]> {
  const out: Record<string, ChallengeMessage[]> = {};
  for (const ch of challenges) {
    if (ch.format !== "daily") continue;
    out[ch.id] = [];
  }

  const survivor = challenges.find((c) => c.id === "survivor");
  if (survivor) {
    out.survivor = [
      {
        id: "seed-survivor-1",
        challengeId: "survivor",
        userId: "pat",
        body: "Locked in. Who's still alive?",
        sentAt: now - 3 * 3600_000,
        stepsAtSend: 10_420,
        targetSteps: 10_000,
      },
      {
        id: "seed-survivor-2",
        challengeId: "survivor",
        userId: "matt",
        body: "Out. Missed yesterday.",
        sentAt: now - 2 * 3600_000,
        stepsAtSend: 0,
        targetSteps: 10_000,
      },
      {
        id: "seed-survivor-3",
        challengeId: "survivor",
        userId: "sebastian",
        body: "Not done yet. Long walk tonight.",
        sentAt: now - 45 * 60_000,
        stepsAtSend: 7900,
        targetSteps: 10_000,
      },
    ];
  }

  const month = challenges.find((c) => c.id === "month");
  if (month) {
    out.month = [
      {
        id: "seed-month-1",
        challengeId: "month",
        userId: "pat",
        body: "10 days hit. Catch me if you can.",
        sentAt: now - 5 * 3600_000,
        stepsAtSend: 12_400,
        targetSteps: 12_000,
      },
      {
        id: "seed-month-2",
        challengeId: "month",
        userId: "sebastian",
        body: "One miss on day 6 still stings.",
        sentAt: now - 90 * 60_000,
        stepsAtSend: 9800,
        targetSteps: 12_000,
      },
    ];
  }

  return out;
}