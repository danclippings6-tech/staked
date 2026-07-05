import type { ChallengeParticipant, InviteStatus } from "./challenges";

export type { InviteStatus };

export function participantInviteStatus(
  p: ChallengeParticipant,
): InviteStatus {
  return p.inviteStatus ?? "pending";
}

export function inviteSummary(participants: ChallengeParticipant[]) {
  const accepted = participants.filter(
    (p) => participantInviteStatus(p) === "accepted",
  ).length;
  const pending = participants.length - accepted;
  return {
    accepted,
    pending,
    total: participants.length,
    allAccepted: participants.length > 0 && pending === 0,
  };
}

/** Minimum party slots shown (you + friend slots). */
export const PARTY_MIN_SLOTS = 4;

export function partyReadyCount(participants: ChallengeParticipant[]) {
  const friendsIn = participants.filter(
    (p) => participantInviteStatus(p) === "accepted",
  ).length;
  return 1 + friendsIn;
}

export function partyInviteHeadline(
  participants: ChallengeParticipant[],
  scheduled: boolean,
): { title: string; subtitle: string; ready: boolean } {
  const total = 1 + participants.length;
  const readyCount = partyReadyCount(participants);

  if (!scheduled) {
    if (participants.length === 0) {
      return {
        title: "Party",
        subtitle: "Just you — tap + to invite",
        ready: true,
      };
    }
    return {
      title: `${total} invited`,
      subtitle: `${participants.length} friend${participants.length === 1 ? "" : "s"} joining`,
      ready: true,
    };
  }

  if (participants.length === 0) {
    return {
      title: "1/1 ready",
      subtitle: "Tap + to fill your party",
      ready: false,
    };
  }

  const pending = participants.filter(
    (p) => participantInviteStatus(p) === "pending",
  );
  const allAccepted = pending.length === 0;

  if (allAccepted) {
    return {
      title: `${readyCount}/${total} ready`,
      subtitle: "Everyone accepted",
      ready: true,
    };
  }

  const waitingName = pending.length === 1 ? pending[0]!.name : null;
  return {
    title: `${readyCount}/${total} ready`,
    subtitle: waitingName
      ? `Waiting on ${waitingName}`
      : `Waiting on ${pending.length} friends`,
    ready: false,
  };
}

export function scheduledInviteCopy(
  participants: ChallengeParticipant[],
  joined: number,
  startsLabel: string,
): { note: string; ready: boolean } {
  const { pending, allAccepted } = inviteSummary(participants);

  if (participants.length === 0) {
    return {
      note: `${startsLabel} — invite someone to join.`,
      ready: false,
    };
  }
  if (allAccepted) {
    return {
      note: `${joined} in · all accepted · no need to add more`,
      ready: true,
    };
  }
  const waiting =
    pending === 1 ? "1 friend still needs to accept" : `${pending} friends still need to accept`;
  return {
    note: `${joined} in · ${waiting}`,
    ready: false,
  };
}