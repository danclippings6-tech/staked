import type { Challenge } from "./challenges";
import { challengePhase, potCents } from "./challenges";
import { friendById } from "./friends";
import { money } from "./format";
import { CURRENT_USER } from "./user";

export type RemovalKind =
  | "remove"
  | "cancel"
  | "cancel-pending"
  | "remove-ended"
  | "blocked";

export interface ChallengeRemoval {
  kind: RemovalKind;
  title: string;
  body: string;
  buttonLabel: string;
  refundNote?: string;
  waitingOn?: string[];
}

export function challengeMemberIds(ch: Challenge): string[] {
  return [CURRENT_USER.id, ...(ch.participants?.map((p) => p.id) ?? [])];
}

export function challengeMemberNames(ch: Challenge): string[] {
  return ["You", ...(ch.participants?.map((p) => p.name) ?? [])];
}

export function isSoloChallenge(ch: Challenge): boolean {
  return (ch.participants?.length ?? 0) === 0;
}

/** Seed/demo friends auto-approve cancel so the flow is testable without a backend. */
export function isDemoChallenge(ch: Challenge): boolean {
  const roster = ch.participants ?? [];
  return roster.length > 0 && roster.every((p) => friendById(p.id) != null);
}

export function cancelVotesFor(ch: Challenge): string[] {
  return ch.cancelVotes ?? [];
}

export function cancelPendingNames(ch: Challenge): string[] {
  const voted = new Set(cancelVotesFor(ch));
  const waiting: string[] = [];
  if (!voted.has(CURRENT_USER.id)) waiting.push("You");
  for (const p of ch.participants ?? []) {
    if (!voted.has(p.id)) waiting.push(p.name);
  }
  return waiting;
}

export function allMembersApprovedCancel(ch: Challenge): boolean {
  return challengeMemberIds(ch).every((id) => cancelVotesFor(ch).includes(id));
}

export function challengeRemoval(
  ch: Challenge,
  now = Date.now(),
): ChallengeRemoval {
  const phase = challengePhase(ch, now);
  const solo = isSoloChallenge(ch);
  const pot = potCents(ch);
  const hasMoney = pot > 0;
  const votes = cancelVotesFor(ch);
  const hasRequest = votes.length > 0;

  if (phase === "ended") {
    return {
      kind: "remove-ended",
      title: "Remove from your list",
      body: "This challenge is over. Removing it only hides it here. Results and payouts stay on record.",
      buttonLabel: "Remove",
    };
  }

  if (!solo && phase === "live" && hasMoney) {
    return {
      kind: "blocked",
      title: "Can't cancel while live",
      body: `Everyone is competing and ${money(pot)} is in the pot. Challenges with money on the line run to the end. Stakes pay out when it finishes.`,
      buttonLabel: "",
    };
  }

  if (!solo && phase === "live" && !hasMoney) {
    if (hasRequest && !allMembersApprovedCancel(ch)) {
      const waitingOn = cancelPendingNames(ch);
      return {
        kind: "cancel-pending",
        title: "Cancel pending",
        body: "Everyone has to agree before a live challenge ends. No money on the line.",
        buttonLabel: "You approved",
        waitingOn,
      };
    }
    return {
      kind: "cancel",
      title: "Cancel challenge",
      body: "Everyone in the challenge must agree to cancel. No money is at stake.",
      buttonLabel: hasRequest ? "Approve cancel" : "Request cancel",
    };
  }

  if (!solo && phase === "scheduled") {
    if (hasRequest && !allMembersApprovedCancel(ch)) {
      const waitingOn = cancelPendingNames(ch);
      return {
        kind: "cancel-pending",
        title: "Cancel pending",
        body: `Stakes stay locked until everyone approves. If all agree, ${money(pot)} is returned to each person.`,
        buttonLabel: votes.includes(CURRENT_USER.id) ? "You approved" : "Approve cancel",
        refundNote: `Full refund to everyone when all ${challengeMemberNames(ch).length} approve.`,
        waitingOn,
      };
    }
    return {
      kind: "cancel",
      title: "Cancel before it starts",
      body: `Everyone joined has to agree. If all approve, each person gets their stake back (${money(pot)} total).`,
      buttonLabel: hasRequest ? "Approve cancel" : "Request cancel",
      refundNote: "Money is only released after unanimous approval.",
    };
  }

  if (solo && hasMoney && phase === "live") {
    return {
      kind: "blocked",
      title: "Finish or forfeit",
      body: `You have ${money(ch.stakeCents)} staked on a live challenge. Solo challenges with money can't be deleted. See it through or miss out on the pot.`,
      buttonLabel: "",
    };
  }

  if (solo && hasMoney && phase === "scheduled") {
    return {
      kind: "remove",
      title: "Cancel challenge",
      body: `This hasn't started. ${money(ch.stakeCents)} goes back to your wallet.`,
      buttonLabel: "Cancel & refund",
      refundNote: `Refund ${money(ch.stakeCents)} to your wallet.`,
    };
  }

  return {
    kind: "remove",
    title: "Remove challenge",
    body: solo
      ? "Only you are in this challenge. Removing it deletes it from your list."
      : "Remove this challenge from your list.",
    buttonLabel: "Remove",
    refundNote: hasMoney ? `No refund needed. ${money(pot)} was never collected.` : undefined,
  };
}