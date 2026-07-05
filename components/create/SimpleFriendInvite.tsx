import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { CREATE_KEYBOARD_DONE_ID } from "@/components/create/KeyboardDoneAccessory";
import { Avatar } from "@/components/profile/Avatar";
import type { ChallengeParticipant } from "@/lib/challenges";
import {
  FRIEND_ROSTER,
  filterFriends,
  friendByHandle,
  friendToParticipant,
  normalizeHandle,
  participantFromHandle,
} from "@/lib/friends";
import { participantInviteStatus } from "@/lib/invites";
import type { CreateAccent } from "@/lib/createAccents";
import { c, r, s, t } from "@/lib/theme";

export function SimpleFriendInvite({
  invites,
  stakeCents,
  onChange,
  accent,
  mode = "draft",
}: {
  invites: ChallengeParticipant[];
  stakeCents: number;
  onChange: (next: ChallengeParticipant[]) => void;
  accent: CreateAccent;
  mode?: "draft" | "scheduled";
}) {
  const scheduled = mode === "scheduled";
  const [query, setQuery] = useState("");
  const invitedHandles = new Set(invites.map((i) => i.handle));
  const filtered = useMemo(() => filterFriends(query), [query]);

  const handleCandidate = useMemo(() => {
    const h = normalizeHandle(query);
    if (!h || h.length < 2 || friendByHandle(h) || invitedHandles.has(h)) {
      return null;
    }
    return participantFromHandle(query, stakeCents, invites.length);
  }, [query, stakeCents, invites.length, invitedHandles]);

  function add(p: ChallengeParticipant) {
    if (invites.some((i) => i.id === p.id || i.handle === p.handle)) return;
    void Haptics.selectionAsync();
    onChange([
      ...invites,
      scheduled ? { ...p, inviteStatus: "pending" as const } : p,
    ]);
    setQuery("");
  }

  function remove(handle: string) {
    void Haptics.selectionAsync();
    onChange(invites.filter((i) => i.handle !== handle));
  }

  function toggleFriend(friendId: string) {
    const friend = FRIEND_ROSTER.find((f) => f.id === friendId);
    if (!friend) return;
    if (invitedHandles.has(friend.handle)) {
      remove(friend.handle);
      return;
    }
    add(friendToParticipant(friend, stakeCents));
  }

  return (
    <View style={styles.wrap}>
      {invites.length > 0 ? (
        <View style={styles.invitedRow}>
          {invites.map((p) => {
            const status = participantInviteStatus(p);
            const waiting = scheduled && status === "pending";
            return (
              <View
                key={p.handle}
                style={[
                  styles.invitedChip,
                  waiting && {
                    borderColor: accent.border,
                    backgroundColor: accent.glow,
                  },
                ]}
              >
                <Avatar name={p.name} color={p.color} size={28} />
                <Text style={styles.invitedName} numberOfLines={1}>
                  {p.name}
                </Text>
                {scheduled ? (
                  <Text
                    style={[
                      styles.invitedStatus,
                      { color: waiting ? accent.color : c.tertiary },
                    ]}
                  >
                    {waiting ? "Waiting" : "In"}
                  </Text>
                ) : null}
                <Pressable onPress={() => remove(p.handle)} hitSlop={8}>
                  <Ionicons name="close-circle" size={16} color={c.muted} />
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.empty}>Just you for now — tap friends below to add.</Text>
      )}

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={c.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search friends or @handle"
          placeholderTextColor={c.muted}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.searchInput}
          inputAccessoryViewID={CREATE_KEYBOARD_DONE_ID}
          returnKeyType="done"
          onSubmitEditing={() => {
            if (handleCandidate) add(handleCandidate);
          }}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => setQuery("")} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={c.muted} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        style={styles.list}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
      >
        {filtered.map((friend) => {
          const invited = invitedHandles.has(friend.handle);
          return (
            <Pressable
              key={friend.id}
              onPress={() => toggleFriend(friend.id)}
              style={({ pressed }) => [
                styles.row,
                invited && {
                  backgroundColor: accent.dim,
                  borderColor: accent.border,
                },
                pressed && styles.rowPressed,
              ]}
            >
              <Avatar name={friend.name} color={friend.color} size={36} />
              <Text
                style={[styles.rowName, invited && { color: accent.color }]}
              >
                {friend.name}
              </Text>
              <View
                style={[
                  styles.check,
                  invited && {
                    backgroundColor: accent.color,
                    borderColor: accent.color,
                  },
                ]}
              >
                {invited ? (
                  <Ionicons name="checkmark" size={14} color={c.bg} />
                ) : null}
              </View>
            </Pressable>
          );
        })}

        {handleCandidate ? (
          <Pressable
            onPress={() => add(handleCandidate)}
            style={({ pressed }) => [styles.addRow, pressed && styles.rowPressed]}
          >
            <View style={styles.addIcon}>
              <Ionicons name="at" size={16} color={c.secondary} />
            </View>
            <View style={styles.addMeta}>
              <Text style={styles.rowName}>Invite {handleCandidate.handle}</Text>
              <Text style={styles.addSub}>Not in your friends list</Text>
            </View>
            <Ionicons name="add" size={20} color={accent.color} />
          </Pressable>
        ) : null}

        {query.trim() && filtered.length === 0 && !handleCandidate ? (
          <Text style={styles.noMatch}>No matches — try a full @handle</Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: s.sm,
  },
  invitedRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  invitedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: 4,
    paddingRight: 8,
    paddingVertical: 4,
    borderRadius: r.pill,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    maxWidth: "100%",
  },
  invitedName: {
    ...t.caption,
    color: c.text,
    fontWeight: "600",
    maxWidth: 72,
  },
  invitedStatus: {
    ...t.label,
    fontSize: 10,
  },
  empty: {
    ...t.small,
    color: c.muted,
    lineHeight: 18,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    borderRadius: r.md,
    backgroundColor: c.surfaceElevated,
    paddingHorizontal: s.md,
  },
  searchInput: {
    flex: 1,
    ...t.body,
    color: c.text,
    paddingVertical: 12,
  },
  list: {
    maxHeight: 200,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    borderRadius: r.md,
    backgroundColor: c.surface,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
    paddingHorizontal: s.md,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.borderSubtle,
  },
  rowPressed: {
    opacity: 0.9,
  },
  rowName: {
    ...t.caption,
    color: c.secondary,
    fontWeight: "600",
    flex: 1,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: c.border,
    alignItems: "center",
    justifyContent: "center",
  },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
    paddingHorizontal: s.md,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.borderSubtle,
  },
  addIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: c.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  addMeta: {
    flex: 1,
    gap: 1,
  },
  addSub: {
    ...t.small,
    color: c.muted,
  },
  noMatch: {
    ...t.small,
    color: c.muted,
    textAlign: "center",
    padding: s.lg,
  },
});