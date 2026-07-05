import { Pressable, StyleSheet, Text, View } from "react-native";
import { Avatar } from "@/components/profile/Avatar";
import type { UserProfile } from "@/lib/profile";
import {
  dailyMemberStatusLine,
  type DailyStandingsState,
} from "@/lib/dailyStandings";
import { c, r, s, t } from "@/lib/theme";

export function DailyStandingsBoard({
  state,
  compact = false,
  embedded = false,
  profiles,
  onMemberPress,
}: {
  state: DailyStandingsState;
  target: number;
  compact?: boolean;
  embedded?: boolean;
  profiles?: Record<string, UserProfile>;
  onMemberPress?: (memberId: string) => void;
}) {
  const avatarSize = compact ? 36 : 40;

  return (
    <View
      style={[
        embedded ? styles.boardEmbedded : styles.board,
        !embedded && compact && styles.boardCompact,
        embedded && compact && styles.boardEmbeddedCompact,
      ]}
    >
      {state.members.map((member, index) => {
        const prof = profiles?.[member.id];
        const isLast = index === state.members.length - 1;
        const statusLine = dailyMemberStatusLine(
          member,
          state.leaderDaysHit,
          state.survivor,
        );

        return (
          <Pressable
            key={member.id}
            style={({ pressed }) => [
              styles.member,
              member.isYou && styles.memberYou,
              !isLast && styles.memberDivider,
              pressed && onMemberPress && styles.memberPressed,
            ]}
            onPress={
              onMemberPress ? () => onMemberPress(member.id) : undefined
            }
            disabled={!onMemberPress}
          >
            <Avatar
              name={member.name}
              color={prof?.color ?? member.color}
              uri={prof?.avatarUri}
              size={avatarSize}
              hit={member.status === "hit"}
            />
            <View style={styles.memberBody}>
              <Text
                style={[styles.memberName, member.isYou && styles.memberNameYou]}
                numberOfLines={1}
              >
                {member.isYou ? "You" : member.name}
              </Text>
              <Text
                style={[
                  styles.memberStatus,
                  member.status === "hit" && styles.memberStatusHit,
                  member.status === "out" && styles.memberStatusOut,
                ]}
                numberOfLines={2}
              >
                {statusLine}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: "100%",
    backgroundColor: c.surface,
    borderRadius: r.lg,
    borderWidth: 1,
    borderColor: c.border,
    padding: s.lg,
    gap: 0,
  },
  boardCompact: {
    padding: s.md,
  },
  boardEmbedded: {
    width: "100%",
    gap: 0,
  },
  boardEmbeddedCompact: {},
  member: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm + 2,
    paddingVertical: 10,
  },
  memberYou: {
    marginHorizontal: -6,
    paddingHorizontal: 6,
    borderRadius: r.md,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  memberDivider: {
    borderBottomWidth: 1,
    borderBottomColor: c.borderSubtle,
  },
  memberPressed: {
    opacity: 0.82,
  },
  memberBody: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  memberName: {
    ...t.small,
    color: c.secondary,
    fontWeight: "500",
  },
  memberNameYou: {
    color: c.text,
    fontWeight: "600",
  },
  memberStatus: {
    ...t.caption,
    color: c.tertiary,
    lineHeight: 18,
  },
  memberStatusHit: {
    color: c.success,
  },
  memberStatusOut: {
    color: c.muted,
  },
});