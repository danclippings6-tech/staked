import { StyleSheet, Text, View } from "react-native";
import type { CompetitionState } from "@/lib/competition";
import { money } from "@/lib/format";
import { memberInitial } from "@/lib/user";
import { c, r, s, t } from "@/lib/theme";

export function RosterBoard({
  state,
  compact = false,
}: {
  state: CompetitionState;
  compact?: boolean;
}) {
  return (
    <View style={[styles.board, compact && styles.boardCompact]}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>Joined</Text>
        <Text style={styles.headerMeta}>
          {state.total} in · {money(state.potCents)} pot
        </Text>
      </View>

      {state.entries.map((row) => (
        <View
          key={row.id}
          style={[styles.row, row.isYou && styles.rowYou]}
        >
          <View style={styles.left}>
            <View
              style={[
                styles.avatar,
                compact && styles.avatarCompact,
                { backgroundColor: row.color },
              ]}
            >
              <Text style={styles.initials}>
                {memberInitial(row.name)}
              </Text>
            </View>
            <View>
              <Text style={[styles.name, row.isYou && styles.nameYou]}>
                {row.isYou ? "You" : row.name}
              </Text>
            </View>
          </View>
          <Text style={[styles.stake, row.isYou && styles.stakeYou]}>
            {money(row.stakeCents)} staked
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: "100%",
    backgroundColor: c.surfaceElevated,
    borderRadius: r.lg,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    padding: s.lg,
    gap: 12,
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
    gap: s.sm,
  },
  rowYou: {
    marginHorizontal: -8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: c.successDim,
    borderWidth: 1,
    borderColor: c.borderSubtle,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
    flex: 1,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarCompact: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  initials: {
    ...t.caption,
    color: c.bg,
    fontWeight: "700",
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
  stake: {
    ...t.caption,
    color: c.success,
  },
  stakeYou: {
    color: c.text,
  },
});