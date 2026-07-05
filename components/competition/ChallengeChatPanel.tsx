import { StyleSheet, View } from "react-native";
import { ChallengeChat } from "@/components/chat/ChallengeChat";
import type { ChallengeMessage } from "@/lib/chat";
import type { UserProfile } from "@/lib/profile";
import { c, s } from "@/lib/theme";

export function ChallengeChatPanel({
  challengeId,
  messages,
  profiles,
  memberCount,
  onSend,
  onOpenProfile,
  onComposerFocus,
  onComposerBlur,
  compact = false,
  embedded = false,
}: {
  challengeId: string;
  messages: ChallengeMessage[];
  profiles: Record<string, UserProfile>;
  memberCount: number;
  onSend: (body: string) => void;
  onOpenProfile: (userId: string) => void;
  onComposerFocus?: (composer?: import("react-native").View | null) => void;
  onComposerBlur?: () => void;
  compact?: boolean;
  embedded?: boolean;
}) {
  return (
    <View
      style={[
        embedded ? styles.boardEmbedded : styles.board,
        !embedded && compact && styles.boardCompact,
        embedded && compact && styles.boardEmbeddedCompact,
      ]}
    >
      <ChallengeChat
        embedded
        challengeId={challengeId}
        messages={messages}
        profiles={profiles}
        memberCount={memberCount}
        onSend={onSend}
        onOpenProfile={onOpenProfile}
        onComposerFocus={onComposerFocus}
        onComposerBlur={onComposerBlur}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: "100%",
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    padding: s.lg,
    gap: 12,
  },
  boardCompact: {
    padding: s.md,
    gap: 10,
  },
  boardEmbedded: {
    width: "100%",
    gap: 12,
  },
  boardEmbeddedCompact: {
    gap: 10,
  },
});