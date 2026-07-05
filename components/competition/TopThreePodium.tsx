import { StyleSheet, Text, View } from "react-native";
import { Avatar } from "@/components/profile/Avatar";
import type { UserProfile } from "@/lib/profile";
import { steps } from "@/lib/format";
import type { PodiumState } from "@/lib/leaderboard";
import { podiumHeadline } from "@/lib/leaderboard";
import { updatedLabel } from "@/lib/mission";
import { c, r, s, t } from "@/lib/theme";

const MEDAL = ["🥇", "🥈", "🥉"] as const;

export function TopThreePodium({
  state,
  profiles,
  compact = false,
}: {
  state: PodiumState;
  profiles?: Record<string, UserProfile>;
  compact?: boolean;
}) {
  const refreshed = state.refreshedAt
    ? updatedLabel(state.refreshedAt)
    : "live";

  return (
    <View style={[styles.board, compact && styles.boardCompact]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Today's race</Text>
          <Text style={styles.subtitle}>{podiumHeadline(state)}</Text>
        </View>
        <View style={styles.refreshPill}>
          <View style={styles.refreshDot} />
          <Text style={styles.refreshText}>{refreshed}</Text>
        </View>
      </View>

      <View style={styles.podium}>
        {state.entries.map((entry, index) => {
          const prof = profiles?.[entry.id];
          const medal = MEDAL[index] ?? "";
          const isLeader = entry.rank === 1;

          return (
            <View
              key={entry.id}
              style={[
                styles.slot,
                entry.isYou && styles.slotYou,
                isLeader && styles.slotLeader,
              ]}
            >
              <View style={styles.slotTop}>
                <Text style={styles.medal}>{medal}</Text>
                <Avatar
                  name={entry.isYou ? "You" : entry.name}
                  color={prof?.color ?? entry.color}
                  uri={prof?.avatarUri}
                  size={compact ? 34 : 40}
                  hit={entry.status === "hit"}
                />
              </View>
              <Text
                style={[styles.name, entry.isYou && styles.nameYou]}
                numberOfLines={1}
              >
                {entry.isYou ? "You" : entry.name}
              </Text>
              <Text style={[styles.steps, entry.isYou && styles.stepsYou]}>
                {steps(entry.steps)}
              </Text>
              <Text style={styles.rankLabel}>#{entry.rank}</Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.footer}>
        {state.total} racing · refreshes every 30 min
      </Text>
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
    gap: s.md,
  },
  boardCompact: {
    padding: s.md,
    gap: s.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: s.sm,
  },
  title: {
    ...t.label,
    color: c.tertiary,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  subtitle: {
    ...t.small,
    color: c.text,
    fontWeight: "600",
    marginTop: 2,
  },
  refreshPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: r.pill,
    backgroundColor: c.surfaceMuted,
    borderWidth: 1,
    borderColor: c.borderSubtle,
  },
  refreshDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: c.success,
  },
  refreshText: {
    ...t.label,
    fontSize: 11,
    color: c.tertiary,
    fontWeight: "500",
  },
  podium: {
    flexDirection: "row",
    gap: 8,
    alignItems: "stretch",
  },
  slot: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: r.md,
    backgroundColor: c.surfaceMuted,
    borderWidth: 1,
    borderColor: c.borderSubtle,
  },
  slotYou: {
    backgroundColor: "rgba(74, 222, 128, 0.08)",
    borderColor: c.successMuted,
  },
  slotLeader: {
    transform: [{ translateY: -4 }],
  },
  slotTop: {
    alignItems: "center",
    gap: 4,
  },
  medal: {
    fontSize: 14,
    lineHeight: 18,
  },
  name: {
    ...t.caption,
    color: c.secondary,
    fontWeight: "500",
    maxWidth: "100%",
  },
  nameYou: {
    color: c.text,
    fontWeight: "700",
  },
  steps: {
    ...t.small,
    color: c.tertiary,
    fontVariant: ["tabular-nums"],
    fontWeight: "600",
  },
  stepsYou: {
    color: c.success,
  },
  rankLabel: {
    ...t.label,
    fontSize: 11,
    color: c.muted,
  },
  footer: {
    ...t.label,
    fontSize: 11,
    color: c.muted,
    textAlign: "center",
  },
});