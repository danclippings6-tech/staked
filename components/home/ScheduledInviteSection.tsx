import { StyleSheet, Text, View } from "react-native";
import { SimpleFriendInvite } from "@/components/create/SimpleFriendInvite";
import type { Challenge, ChallengeParticipant } from "@/lib/challenges";
import { challengeAccent } from "@/lib/createAccents";
import { partyInviteHeadline } from "@/lib/invites";
import type { UserProfile } from "@/lib/profile";
import { c, r, s, t } from "@/lib/theme";

export function ScheduledInviteSection({
  challenge,
  participants,
  onUpdateInvites,
  profiles: _profiles,
}: {
  challenge: Challenge;
  participants: ChallengeParticipant[];
  onUpdateInvites: (next: ChallengeParticipant[]) => void;
  profiles?: Record<string, UserProfile>;
}) {
  const accent = challengeAccent(challenge);
  const headline = partyInviteHeadline(participants, true);

  return (
    <View
      style={[
        styles.card,
        {
          borderColor: accent.border,
          backgroundColor: c.surface,
        },
      ]}
    >
      <Text style={[styles.status, { color: accent.color }]}>
        {headline.title}
      </Text>
      <Text style={styles.statusSub}>{headline.subtitle}</Text>
      <SimpleFriendInvite
        invites={participants}
        stakeCents={challenge.stakeCents}
        onChange={onUpdateInvites}
        accent={accent}
        mode="scheduled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    borderRadius: r.xl,
    borderWidth: 1,
    padding: s.lg,
    gap: s.sm,
  },
  status: {
    ...t.caption,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  statusSub: {
    ...t.small,
    color: c.muted,
    marginBottom: 2,
  },
});