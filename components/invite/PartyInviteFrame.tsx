import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Avatar } from "@/components/profile/Avatar";
import { PartyFriendPicker } from "@/components/invite/PartyFriendPicker";
import type { ChallengeParticipant } from "@/lib/challenges";
import {
  PARTY_MIN_SLOTS,
  participantInviteStatus,
  partyInviteHeadline,
} from "@/lib/invites";
import type { UserProfile } from "@/lib/profile";
import { ME_ID } from "@/lib/profile";
import {
  CREATE_ACCENTS,
  type CreateAccent,
} from "@/lib/createAccents";
import { c, r, s, t } from "@/lib/theme";

const SLOT = 76;

type Slot =
  | { kind: "leader" }
  | { kind: "member"; participant: ChallengeParticipant; index: number }
  | { kind: "empty"; index: number };

export function PartyInviteFrame({
  invites,
  stakeCents,
  onChange,
  mode = "draft",
  profiles,
  meId = ME_ID,
  compact = false,
  accent = CREATE_ACCENTS.crew,
}: {
  invites: ChallengeParticipant[];
  stakeCents: number | null;
  onChange: (next: ChallengeParticipant[]) => void;
  mode?: "draft" | "scheduled";
  profiles?: Record<string, UserProfile>;
  meId?: string;
  compact?: boolean;
  accent?: CreateAccent;
}) {
  const scheduled = mode === "scheduled";
  const effectiveStake = stakeCents ?? 0;
  const me = profiles?.[meId];
  const headline = partyInviteHeadline(invites, scheduled);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeMemberIndex, setActiveMemberIndex] = useState<number | null>(
    null,
  );

  const slots = useMemo(() => buildSlots(invites), [invites]);

  function addParticipant(p: ChallengeParticipant) {
    if (invites.some((i) => i.id === p.id || i.handle === p.handle)) return;
    onChange([
      ...invites,
      scheduled ? { ...p, inviteStatus: "pending" as const } : p,
    ]);
    setPickerOpen(false);
    setActiveMemberIndex(null);
  }

  function remove(handle: string) {
    void Haptics.selectionAsync();
    onChange(invites.filter((i) => i.handle !== handle));
    setActiveMemberIndex(null);
  }

  function openInvitePicker() {
    void Haptics.selectionAsync();
    setActiveMemberIndex(null);
    setPickerOpen(true);
  }

  function onMemberPress(slot: Extract<Slot, { kind: "member" }>) {
    void Haptics.selectionAsync();
    if (activeMemberIndex === slot.index && pickerOpen) {
      setPickerOpen(false);
      setActiveMemberIndex(null);
      return;
    }
    setActiveMemberIndex(slot.index);
    setPickerOpen(false);
  }

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.headline,
          {
            borderColor: accent.border,
            backgroundColor: accent.glow,
          },
        ]}
      >
        <View style={[styles.accentBar, { backgroundColor: accent.color }]} />
        <View style={styles.headlineBody}>
          <View style={styles.headlineRow}>
            <Text style={[styles.headlineTitle, { color: accent.color }]}>
              {headline.title}
            </Text>
            {scheduled && headline.ready ? (
              <View
                style={[
                  styles.setBadge,
                  {
                    backgroundColor: accent.dim,
                    borderColor: accent.border,
                  },
                ]}
              >
                <Ionicons name="checkmark" size={12} color={accent.color} />
                <Text style={[styles.setBadgeText, { color: accent.color }]}>
                  Set
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.headlineSub}>{headline.subtitle}</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.slotRow}
      >
        {slots.map((slot, i) => {
          if (slot.kind === "leader") {
            return (
              <LeaderSlot
                key="leader"
                name={me?.name ?? "You"}
                color={me?.color ?? c.text}
                uri={me?.avatarUri}
                scheduled={scheduled}
                accent={accent}
              />
            );
          }
          if (slot.kind === "empty") {
            return (
              <EmptySlot
                key={`empty-${i}`}
                onPress={openInvitePicker}
                active={pickerOpen && activeMemberIndex === null}
                accent={accent}
              />
            );
          }
          const prof = profiles?.[slot.participant.id];
          const status = participantInviteStatus(slot.participant);
          const isActive = activeMemberIndex === slot.index;
          return (
            <MemberSlot
              key={slot.participant.handle}
              name={slot.participant.name}
              color={prof?.color ?? slot.participant.color}
              uri={prof?.avatarUri}
              scheduled={scheduled}
              status={status}
              active={isActive}
              accent={accent}
              onPress={() => onMemberPress(slot)}
            />
          );
        })}
      </ScrollView>

      {activeMemberIndex !== null && !pickerOpen ? (
        <MemberActions
          participant={invites[activeMemberIndex]!}
          scheduled={scheduled}
          accent={accent}
          onRemove={() => remove(invites[activeMemberIndex]!.handle)}
          onClose={() => setActiveMemberIndex(null)}
        />
      ) : null}

      {pickerOpen ? (
        <PartyFriendPicker
          invites={invites}
          stakeCents={effectiveStake}
          onPick={addParticipant}
          onRemove={remove}
          onClose={() => setPickerOpen(false)}
          compact={compact}
          accent={accent}
        />
      ) : null}

      {!pickerOpen && activeMemberIndex === null && invites.length === 0 ? (
        <Pressable
          onPress={openInvitePicker}
          style={({ pressed }) => [
            styles.inviteCta,
            {
              borderColor: accent.border,
              backgroundColor: accent.dim,
            },
            pressed && styles.slotPressed,
          ]}
        >
          <Ionicons name="person-add" size={18} color={accent.color} />
          <Text style={[styles.inviteCtaText, { color: accent.color }]}>
            Invite a friend
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function buildSlots(participants: ChallengeParticipant[]): Slot[] {
  const slots: Slot[] = [{ kind: "leader" }];
  for (let i = 0; i < participants.length; i++) {
    slots.push({ kind: "member", participant: participants[i]!, index: i });
  }
  const target = Math.max(PARTY_MIN_SLOTS, slots.length + 1);
  while (slots.length < target) {
    slots.push({ kind: "empty", index: slots.length });
  }
  return slots;
}

function LeaderSlot({
  name,
  color,
  uri,
  scheduled,
  accent,
}: {
  name: string;
  color: string;
  uri?: string | null;
  scheduled: boolean;
  accent: CreateAccent;
}) {
  return (
    <View
      style={[
        styles.slot,
        {
          borderColor: accent.border,
          backgroundColor: accent.dim,
        },
      ]}
    >
      <View
        style={[
          styles.crown,
          {
            backgroundColor: accent.dim,
            borderColor: accent.border,
          },
        ]}
      >
        <Ionicons name="star" size={10} color={accent.color} />
      </View>
      <Avatar name={name} color={color} uri={uri ?? undefined} size={48} />
      <Text style={styles.slotName} numberOfLines={1}>
        You
      </Text>
      <StatusPill label={scheduled ? "In" : "Host"} accent={accent} solid />
    </View>
  );
}

function MemberSlot({
  name,
  color,
  uri,
  scheduled,
  status,
  active,
  accent,
  onPress,
}: {
  name: string;
  color: string;
  uri?: string | null;
  scheduled: boolean;
  status: "pending" | "accepted";
  active: boolean;
  accent: CreateAccent;
  onPress: () => void;
}) {
  const in_ = !scheduled || status === "accepted";
  const first = name.split(" ")[0] ?? name;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.slot,
        in_
          ? {
              borderColor: accent.border,
              backgroundColor: accent.dim,
            }
          : {
              borderColor: accent.border,
              backgroundColor: accent.glow,
              borderStyle: "dashed",
            },
        active && {
          borderColor: accent.color,
          backgroundColor: accent.dim,
        },
        pressed && styles.slotPressed,
      ]}
    >
      <Avatar name={name} color={color} uri={uri ?? undefined} size={48} />
      <Text style={styles.slotName} numberOfLines={1}>
        {first}
      </Text>
      <StatusPill
        label={scheduled ? (in_ ? "In" : "Waiting") : "Invited"}
        accent={accent}
        solid={in_}
      />
      {!in_ ? (
        <View style={styles.waitDot}>
          <View style={[styles.waitPulse, { backgroundColor: accent.color }]} />
        </View>
      ) : null}
    </Pressable>
  );
}

function EmptySlot({
  onPress,
  active,
  accent,
}: {
  onPress: () => void;
  active: boolean;
  accent: CreateAccent;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.slot,
        {
          borderColor: accent.border,
          backgroundColor: accent.glow,
          borderStyle: "dashed",
        },
        active && {
          borderColor: accent.color,
          backgroundColor: accent.dim,
        },
        pressed && styles.slotPressed,
      ]}
    >
      <View
        style={[
          styles.emptyCircle,
          {
            borderColor: accent.border,
            backgroundColor: accent.dim,
          },
        ]}
      >
        <Ionicons name="add" size={22} color={accent.color} />
      </View>
      <Text style={[styles.slotNameEmpty, { color: accent.color }]}>Invite</Text>
    </Pressable>
  );
}

function StatusPill({
  label,
  accent,
  solid,
}: {
  label: string;
  accent: CreateAccent;
  solid: boolean;
}) {
  return (
    <Text
      style={[
        styles.slotStatus,
        solid
          ? {
              color: accent.color,
              backgroundColor: accent.dim,
              borderWidth: 1,
              borderColor: accent.border,
            }
          : {
              color: accent.color,
              backgroundColor: accent.glow,
              borderWidth: 1,
              borderColor: accent.border,
              opacity: 0.85,
            },
      ]}
    >
      {label}
    </Text>
  );
}

function MemberActions({
  participant,
  scheduled,
  accent,
  onRemove,
  onClose,
}: {
  participant: ChallengeParticipant;
  scheduled: boolean;
  accent: CreateAccent;
  onRemove: () => void;
  onClose: () => void;
}) {
  const status = participantInviteStatus(participant);
  const waiting = scheduled && status === "pending";

  return (
    <View
      style={[
        styles.actions,
        {
          backgroundColor: accent.glow,
          borderColor: accent.border,
        },
      ]}
    >
      <View style={styles.actionsMeta}>
        <Text style={styles.actionsName}>{participant.name}</Text>
        <Text style={[styles.actionsSub, waiting && { color: accent.color }]}>
          {waiting
            ? "Invite sent — waiting for accept"
            : scheduled
              ? "Accepted and in"
              : "Invited to join"}
        </Text>
      </View>
      <Pressable
        onPress={onRemove}
        style={({ pressed }) => [
          styles.actionsRemove,
          pressed && styles.slotPressed,
        ]}
      >
        <Text style={styles.actionsRemoveText}>
          {waiting ? "Cancel invite" : "Remove"}
        </Text>
      </Pressable>
      <Pressable onPress={onClose} hitSlop={8}>
        <Ionicons name="chevron-up" size={16} color={accent.color} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: s.md,
  },
  headline: {
    borderRadius: r.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  accentBar: {
    height: 3,
    width: "100%",
  },
  headlineBody: {
    gap: 2,
    paddingHorizontal: s.md,
    paddingVertical: s.sm,
  },
  headlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
  },
  headlineTitle: {
    ...t.caption,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  headlineSub: {
    ...t.small,
    color: c.muted,
  },
  setBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: r.pill,
    borderWidth: 1,
  },
  setBadgeText: {
    ...t.label,
    fontSize: 10,
  },
  slotRow: {
    gap: s.sm,
    paddingVertical: 2,
  },
  slot: {
    width: SLOT,
    alignItems: "center",
    gap: 6,
    paddingVertical: s.sm,
    paddingHorizontal: 6,
    borderRadius: r.md,
    borderWidth: 1.5,
    position: "relative",
  },
  slotPressed: {
    opacity: 0.88,
  },
  crown: {
    position: "absolute",
    top: 4,
    right: 4,
    zIndex: 1,
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  slotName: {
    ...t.label,
    fontSize: 11,
    color: c.text,
    maxWidth: SLOT - 8,
    textAlign: "center",
  },
  slotNameEmpty: {
    ...t.label,
    fontSize: 11,
  },
  slotStatus: {
    ...t.label,
    fontSize: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: r.pill,
    overflow: "hidden",
  },
  waitDot: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 8,
    height: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  waitPulse: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  inviteCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: r.md,
    borderWidth: 1,
  },
  inviteCtaText: {
    ...t.caption,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
    padding: s.md,
    borderRadius: r.md,
    borderWidth: 1,
  },
  actionsMeta: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  actionsName: {
    ...t.caption,
    color: c.text,
    fontWeight: "600",
  },
  actionsSub: {
    ...t.small,
    color: c.muted,
  },
  actionsRemove: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: r.pill,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.borderSubtle,
  },
  actionsRemoveText: {
    ...t.label,
    fontSize: 11,
    color: c.danger,
  },
});