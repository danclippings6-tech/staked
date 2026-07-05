import { StyleSheet, Text, View } from "react-native";
import type { CompetitionState } from "@/lib/competition";
import { steps } from "@/lib/format";
import { memberInitial } from "@/lib/user";
import { c, s, t } from "@/lib/theme";

export function CompetitionBoard({
  state,
  compact = false,
}: {
  state: CompetitionState;
  compact?: boolean;
}) {
  return (
    <View style={[styles.board, compact && styles.boardCompact]}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>Leaderboard</Text>
        <Text style={styles.headerMeta}>
          {state.total} in · ${(state.potCents / 100).toFixed(0)} pot
        </Text>
      </View>

      {state.entries.map((row) => (
        <View
          key={row.id}
          style={[styles.row, row.isYou && styles.rowYou, compact && styles.rowCompact]}
        >
          <View style={styles.left}>
            <View
              style={[
                styles.avatar,
                compact && styles.avatarCompact,
                { backgroundColor: row.color },
              ]}
            >
              <Text style={[styles.initials, row.isYou && styles.initialsYou]}>
                {memberInitial(row.name)}
              </Text>
            </View>
            <View style={styles.identity}>
              <View style={styles.nameRow}>
                <Text style={[styles.name, row.isYou && styles.nameYou]}>
                  {row.isYou ? "You" : row.name}
                </Text>
                {row.rank === 1 ? <Text style={styles.leader}>1st</Text> : null}
              </View>
            </View>
          </View>

          <View style={styles.right}>
            <Text style={[styles.stepCount, row.isYou && styles.stepCountYou]}>
              {steps(row.steps)}
            </Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.max(8, row.share * 100)}%`,
                    backgroundColor: row.isYou ? c.text : row.color,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      ))}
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
    gap: 14,
  },
  boardCompact: {
    padding: s.md,
    gap: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLabel: {
    ...t.label,
    color: c.tertiary,
  },
  headerMeta: {
    ...t.small,
    color: c.tertiary,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: s.md,
  },
  rowYou: {
    marginHorizontal: -8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  rowCompact: {
    marginHorizontal: 0,
    paddingHorizontal: 0,
    paddingVertical: 2,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
    flex: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarCompact: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  initials: {
    ...t.caption,
    color: c.bg,

    fontWeight: "700",
  },
  initialsYou: {
    color: c.bg,
  },
  identity: {
    flex: 1,
    gap: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  name: {
    ...t.small,
    color: c.secondary,
    fontWeight: "500",
  },
  nameYou: {
    color: c.text,
    fontWeight: "600",
  },
  leader: {
    ...t.label,
    color: c.success,
  },
  right: {
    width: 92,
    alignItems: "flex-end",
    gap: 6,
  },
  stepCount: {
    ...t.caption,
    color: c.tertiary,
    fontVariant: ["tabular-nums"],
  },
  stepCountYou: {
    color: c.text,
  },
  barTrack: {
    width: "100%",
    height: 4,
    borderRadius: 2,
    backgroundColor: c.progressTrack,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 2,
  },
});