import { View, StyleSheet } from "react-native";
import { PartyFriendPicker } from "@/components/invite/PartyFriendPicker";
import { PartyInviteFrame } from "@/components/invite/PartyInviteFrame";
import type { ChallengeParticipant } from "@/lib/challenges";
import {
  CREATE_ACCENTS,
  type CreateAccent,
} from "@/lib/createAccents";
import { s } from "@/lib/theme";

export function InviteEditor({
  invites,
  stakeCents,
  onChange,
  compact = false,
  mode = "draft",
  pickerOnly = false,
  accent = CREATE_ACCENTS.crew,
}: {
  invites: ChallengeParticipant[];
  stakeCents: number | null;
  onChange: (next: ChallengeParticipant[]) => void;
  compact?: boolean;
  /** draft = creating; scheduled = waiting for friends to accept. */
  mode?: "draft" | "scheduled";
  /** Hide party frame — parent renders slots; show picker only. */
  pickerOnly?: boolean;
  accent?: CreateAccent;
}) {
  const effectiveStake = stakeCents ?? 0;

  if (pickerOnly) {
    return (
      <View style={styles.wrap}>
        <PartyFriendPicker
          invites={invites}
          stakeCents={effectiveStake}
          onPick={(p) => {
            const scheduled = mode === "scheduled";
            if (invites.some((i) => i.id === p.id || i.handle === p.handle)) {
              return;
            }
            onChange([
              ...invites,
              scheduled ? { ...p, inviteStatus: "pending" as const } : p,
            ]);
          }}
          onRemove={(handle) =>
            onChange(invites.filter((i) => i.handle !== handle))
          }
          compact={compact}
          accent={accent}
        />
      </View>
    );
  }

  return (
    <PartyInviteFrame
      invites={invites}
      stakeCents={stakeCents}
      onChange={onChange}
      mode={mode}
      compact={compact}
      accent={accent}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: s.sm,
  },
});