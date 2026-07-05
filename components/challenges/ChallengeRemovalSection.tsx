import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import type { Challenge } from "@/lib/challenges";
import { potCents } from "@/lib/challenges";
import {
  cancelVotesFor,
  challengeRemoval,
} from "@/lib/challengeLifecycle";
import { money } from "@/lib/format";
import { CURRENT_USER } from "@/lib/user";
import { c, s, t } from "@/lib/theme";

export function ChallengeRemovalSection({
  challenge,
  now = Date.now(),
  onRemove,
  onVoteCancel,
}: {
  challenge: Challenge;
  now?: number;
  onRemove: () => void;
  onVoteCancel: () => void;
}) {
  const removal = challengeRemoval(challenge, now);
  const youVoted = cancelVotesFor(challenge).includes(CURRENT_USER.id);
  const pot = potCents(challenge);

  function confirmRemove() {
    Alert.alert(removal.title, removal.body, [
      { text: "Keep", style: "cancel" },
      {
        text: removal.buttonLabel,
        style: "destructive",
        onPress: onRemove,
      },
    ]);
  }

  function confirmCancel() {
    const refund =
      pot > 0
        ? `\n\nIf everyone approves, ${money(pot)} total is returned (${money(challenge.stakeCents)} each).`
        : "";
    Alert.alert(removal.title, `${removal.body}${refund}`, [
      { text: "Keep", style: "cancel" },
      {
        text: removal.buttonLabel,
        style: "destructive",
        onPress: onVoteCancel,
      },
    ]);
  }

  const showButton =
    removal.kind !== "blocked" &&
    !(removal.kind === "cancel-pending" && youVoted);

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionLabel}>Manage</Text>
      <Text style={styles.title}>{removal.title}</Text>
      <Text style={styles.body}>{removal.body}</Text>
      {removal.refundNote ? (
        <Text style={styles.refund}>{removal.refundNote}</Text>
      ) : null}
      {removal.waitingOn && removal.waitingOn.length > 0 ? (
        <Text style={styles.waiting}>
          Waiting on {removal.waitingOn.join(", ")}
        </Text>
      ) : null}

      {showButton ? (
        <Pressable
          onPress={
            removal.kind === "remove" || removal.kind === "remove-ended"
              ? confirmRemove
              : confirmCancel
          }
          style={({ pressed }) => [
            styles.btn,
            removal.kind === "cancel-pending" && !youVoted && styles.btnActive,
            removal.kind !== "cancel-pending" && styles.btnActive,
            pressed && styles.btnPressed,
          ]}
        >
          <Text style={styles.btnText}>{removal.buttonLabel}</Text>
        </Pressable>
      ) : removal.kind === "blocked" ? null : (
        <Text style={styles.approved}>You approved. Waiting on others.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: s.xl,
    paddingTop: s.lg,
    borderTopWidth: 1,
    borderTopColor: c.border,
    gap: s.sm,
  },
  sectionLabel: {
    ...t.label,
    color: c.tertiary,
  },
  title: {
    ...t.caption,
    color: c.text,

    fontWeight: "600",
  },
  body: {
    ...t.small,
    color: c.secondary,

    lineHeight: 20,
  },
  refund: {
    ...t.small,
    color: c.tertiary,

  },
  waiting: {
    ...t.caption,
    color: c.secondary,

  },
  approved: {
    ...t.caption,
    color: c.tertiary,

    marginTop: s.xs,
  },
  btn: {
    marginTop: s.sm,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: c.border,
  },
  btnActive: {
    borderColor: "rgba(239,68,68,0.45)",
    backgroundColor: "rgba(239,68,68,0.08)",
  },
  btnPressed: {
    opacity: 0.85,
  },
  btnText: {
    ...t.caption,
    color: c.danger,

    fontWeight: "600",
  },
});