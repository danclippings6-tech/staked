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
import {
  CREATE_ACCENTS,
  type CreateAccent,
} from "@/lib/createAccents";
import { c, r, s, t } from "@/lib/theme";

export function PartyFriendPicker({
  invites,
  stakeCents,
  onPick,
  onRemove,
  onClose,
  compact = false,
  accent = CREATE_ACCENTS.crew,
}: {
  invites: ChallengeParticipant[];
  stakeCents: number;
  onPick: (p: ChallengeParticipant) => void;
  onRemove?: (handle: string) => void;
  onClose?: () => void;
  compact?: boolean;
  accent?: CreateAccent;
}) {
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

  function addParticipant(p: ChallengeParticipant) {
    if (invites.some((i) => i.id === p.id || i.handle === p.handle)) return;
    void Haptics.selectionAsync();
    onPick(p);
    setQuery("");
    onClose?.();
  }

  function toggleFriend(friendId: string) {
    const friend = FRIEND_ROSTER.find((f) => f.id === friendId);
    if (!friend) return;
    if (invitedHandles.has(friend.handle)) {
      onRemove?.(friend.handle);
      return;
    }
    addParticipant(friendToParticipant(friend, stakeCents));
  }

  const listHeight = compact ? 156 : 220;

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: accent.glow,
          borderColor: accent.border,
        },
      ]}
    >
      <View style={[styles.accentBar, { backgroundColor: accent.color }]} />

      <View style={styles.inner}>
        <View style={styles.head}>
          <Text style={[styles.headLabel, { color: accent.color }]}>
            Pick a friend
          </Text>
          {onClose ? (
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={18} color={accent.color} />
            </Pressable>
          ) : null}
        </View>

        <View
          style={[
            styles.searchWrap,
            {
              borderColor: accent.border,
              backgroundColor: accent.dim,
            },
          ]}
        >
          <Ionicons name="search" size={18} color={accent.color} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search or @handle"
            placeholderTextColor={c.tertiary}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
            inputAccessoryViewID={CREATE_KEYBOARD_DONE_ID}
            returnKeyType="done"
            onSubmitEditing={() => {
              if (handleCandidate) addParticipant(handleCandidate);
            }}
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={c.muted} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          style={[
            styles.list,
            {
              borderColor: accent.border,
              backgroundColor: c.surface,
            },
          ]}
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
                  invited && { backgroundColor: accent.dim },
                  pressed && styles.rowPressed,
                ]}
              >
                <Avatar name={friend.name} color={friend.color} size={36} />
                <View style={styles.rowMeta}>
                  <Text
                    style={[
                      styles.rowName,
                      invited && { color: accent.color },
                    ]}
                  >
                    {friend.name}
                  </Text>
                </View>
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
                  ) : (
                    <Ionicons name="add" size={14} color={accent.color} />
                  )}
                </View>
              </Pressable>
            );
          })}

          {handleCandidate ? (
            <Pressable
              onPress={() => addParticipant(handleCandidate)}
              style={({ pressed }) => [
                styles.addRow,
                { backgroundColor: accent.dim },
                pressed && styles.rowPressed,
              ]}
            >
              <View
                style={[
                  styles.addIcon,
                  {
                    borderColor: accent.border,
                    backgroundColor: accent.glow,
                  },
                ]}
              >
                <Ionicons name="at" size={16} color={accent.color} />
              </View>
              <View style={styles.rowMeta}>
                <Text style={[styles.rowName, { color: accent.color }]}>
                  Invite {handleCandidate.handle}
                </Text>
                <Text style={styles.rowHandle}>Not in your friends list</Text>
              </View>
              <Ionicons name="add-circle" size={22} color={accent.color} />
            </Pressable>
          ) : null}

          {query.trim() && filtered.length === 0 && !handleCandidate ? (
            <Text style={styles.noMatch}>No matches — try a full @handle</Text>
          ) : null}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: r.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  accentBar: {
    height: 3,
    width: "100%",
  },
  inner: {
    gap: s.sm,
    padding: s.md,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headLabel: {
    ...t.label,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
    borderWidth: 1,
    borderRadius: r.md,
    paddingHorizontal: s.md,
  },
  searchInput: {
    flex: 1,
    ...t.body,
    color: c.text,
    paddingVertical: 10,
  },
  list: {
    borderWidth: 1,
    borderRadius: r.md,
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
  rowMeta: {
    flex: 1,
    gap: 1,
  },
  rowName: {
    ...t.caption,
    color: c.secondary,
    fontWeight: "600",
  },
  rowHandle: {
    ...t.small,
    color: c.muted,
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
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  noMatch: {
    ...t.small,
    color: c.muted,
    textAlign: "center",
    padding: s.lg,
  },
});