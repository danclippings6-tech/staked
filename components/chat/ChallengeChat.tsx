import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import {
  KEYBOARD_DONE_ACCESSORY_ID,
  KeyboardDoneAccessory,
} from "@/components/create/KeyboardDoneAccessory";
import { Avatar } from "@/components/profile/Avatar";
import type { ChallengeMessage } from "@/lib/chat";
import { messageStamp } from "@/lib/chat";
import type { UserProfile } from "@/lib/profile";
import { ME_ID } from "@/lib/profile";
import { c, r, s, t } from "@/lib/theme";

export function ChallengeChat({
  challengeId,
  messages,
  profiles,
  memberCount,
  onSend,
  onOpenProfile,
  onComposerFocus,
  onComposerBlur,
  embedded = false,
}: {
  challengeId: string;
  messages: ChallengeMessage[];
  profiles: Record<string, UserProfile>;
  memberCount: number;
  onSend: (body: string) => void;
  onOpenProfile: (userId: string) => void;
  onComposerFocus?: (composer?: View | null) => void;
  onComposerBlur?: () => void;
  embedded?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState("");
  const listRef = useRef<FlatList<ChallengeMessage>>(null);
  const inputRef = useRef<TextInput>(null);
  const composerRef = useRef<View>(null);
  const sorted = [...messages].sort((a, b) => a.sentAt - b.sentAt);

  function dismissKeyboard() {
    inputRef.current?.blur();
    Keyboard.dismiss();
    onComposerBlur?.();
  }

  function handleComposerBlur() {
    onComposerBlur?.();
  }

  useEffect(() => {
    if (sorted.length === 0) return;
    const t = setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 80);
    return () => clearTimeout(t);
  }, [sorted.length, sorted[sorted.length - 1]?.id]);

  function handleComposerFocus() {
    listRef.current?.scrollToEnd({ animated: true });
    onComposerFocus?.(composerRef.current);
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
      onComposerFocus?.(composerRef.current);
    }, 150);
    setTimeout(() => onComposerFocus?.(composerRef.current), 400);
  }

  function submit() {
    const text = draft.trim();
    if (!text) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSend(text);
    setDraft("");
    inputRef.current?.blur();
    Keyboard.dismiss();
    onComposerBlur?.();
    setTimeout(() => {
      inputRef.current?.blur();
      Keyboard.dismiss();
    }, 100);
  }

  const body = (
    <>
      <FlatList
        ref={listRef}
        data={sorted}
        keyExtractor={(m) => m.id}
        contentContainerStyle={[
          styles.list,
          embedded ? styles.listEmbedded : null,
          { paddingBottom: embedded ? s.sm : s.md },
        ]}
        style={embedded ? styles.listBox : undefined}
        showsVerticalScrollIndicator={embedded}
        nestedScrollEnabled={embedded}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={dismissKeyboard}
        ListHeaderComponent={
          embedded ? null : (
            <Text style={styles.roomMeta}>
              {memberCount} {memberCount === 1 ? "member" : "members"}
            </Text>
          )
        }
        ListEmptyComponent={
          embedded ? (
            <Text style={styles.emptyChat}>No messages yet</Text>
          ) : null
        }
        renderItem={({ item }) => (
          <MessageBubble
            msg={item}
            profile={profiles[item.userId]}
            isYou={item.userId === ME_ID}
            onOpenProfile={() => onOpenProfile(item.userId)}
          />
        )}
      />

      <View
        ref={embedded ? composerRef : undefined}
        collapsable={false}
        style={[
          styles.composer,
          embedded && styles.composerEmbedded,
          !embedded && { paddingBottom: Math.max(insets.bottom, s.sm) },
        ]}
      >
        <TextInput
          ref={inputRef}
          style={[styles.input, embedded && styles.inputEmbedded]}
          placeholder="Message"
          placeholderTextColor={c.muted}
          value={draft}
          onChangeText={setDraft}
          onFocus={embedded ? handleComposerFocus : undefined}
          onBlur={embedded ? handleComposerBlur : undefined}
          maxLength={500}
          returnKeyType="send"
          blurOnSubmit
          onSubmitEditing={submit}
          submitBehavior="blurAndSubmit"
          inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
        />
        <Pressable
          onPress={submit}
          style={[styles.send, !draft.trim() && styles.sendOff]}
          disabled={!draft.trim()}
        >
          <Ionicons name="arrow-up" size={18} color={c.bg} />
        </Pressable>
      </View>
    </>
  );

  if (embedded) {
    return (
      <View style={styles.rootEmbedded}>
        {body}
        <KeyboardDoneAccessory />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={insets.top + 56}
    >
      {body}
      <KeyboardDoneAccessory />
    </KeyboardAvoidingView>
  );
}

function MessageBubble({
  msg,
  profile,
  isYou,
  onOpenProfile,
}: {
  msg: ChallengeMessage;
  profile?: UserProfile;
  isYou: boolean;
  onOpenProfile: () => void;
}) {
  const name = profile?.name ?? "Member";
  const hit = msg.stepsAtSend >= msg.targetSteps;

  return (
    <View style={[styles.row, isYou && styles.rowYou]}>
      {!isYou ? (
        <Pressable onPress={onOpenProfile} hitSlop={8}>
          <Avatar
            name={name}
            color={profile?.color ?? c.secondary}
            uri={profile?.avatarUri}
            size={30}
          />
        </Pressable>
      ) : (
        <View style={styles.avatarSpacer} />
      )}
      <View style={[styles.bubbleCol, isYou && styles.bubbleColYou]}>
        {!isYou ? (
          <Pressable onPress={onOpenProfile}>
            <Text style={styles.sender}>{name}</Text>
          </Pressable>
        ) : null}
        <View style={[styles.bubble, isYou ? styles.bubbleYou : styles.bubbleThem]}>
          <Text style={[styles.body, isYou && styles.bodyYou]}>{msg.body}</Text>
        </View>
        <Text style={[styles.stamp, hit && styles.stampHit]}>
          {messageStamp(msg)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  rootEmbedded: {
    minHeight: 260,
    justifyContent: "flex-end",
  },
  listBox: {
    maxHeight: 200,
    flexGrow: 0,
    flexShrink: 1,
  },
  list: {
    paddingTop: s.sm,
    gap: s.md,
  },
  listEmbedded: {
    paddingTop: 0,
    gap: s.sm,
  },
  emptyChat: {
    ...t.caption,
    color: c.muted,
    textAlign: "center",
    paddingVertical: s.md,
  },
  roomMeta: {
    ...t.caption,
    color: c.muted,
    textAlign: "center",
    marginBottom: s.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: s.sm,
    paddingHorizontal: 2,
  },
  rowYou: {
    flexDirection: "row-reverse",
  },
  avatarSpacer: {
    width: 30,
  },
  bubbleCol: {
    maxWidth: "78%",
    gap: 4,
    alignItems: "flex-start",
  },
  bubbleColYou: {
    alignItems: "flex-end",
  },
  sender: {
    ...t.label,
    color: c.tertiary,
    marginLeft: 4,
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleThem: {
    backgroundColor: c.surfaceElevated,
    borderBottomLeftRadius: 4,
  },
  bubbleYou: {
    backgroundColor: c.chatBubble,
    borderBottomRightRadius: 4,
  },
  body: {
    ...t.body,
    color: c.text,
    lineHeight: 22,
  },
  bodyYou: {
    color: c.chatBubbleText,
  },
  stamp: {
    ...t.label,
    color: c.muted,
    marginHorizontal: 4,
    fontVariant: ["tabular-nums"],
  },
  stampHit: {
    color: c.success,
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: s.sm,
    paddingTop: s.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.borderSubtle,
  },
  composerEmbedded: {
    paddingTop: s.sm,
  },
  inputEmbedded: {
    paddingVertical: 8,
    fontSize: 15,
  },
  input: {
    flex: 1,
    ...t.body,
    color: c.text,
    backgroundColor: c.surfaceElevated,
    borderRadius: r.xl,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxHeight: 44,
    borderWidth: 1,
    borderColor: c.borderSubtle,
  },
  send: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: c.chatBubble,
    alignItems: "center",
    justifyContent: "center",
  },
  sendOff: {
    opacity: 0.35,
  },
});