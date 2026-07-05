import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { UnreadDot } from "@/components/ui/UnreadDot";
import type { Challenge } from "@/lib/challenges";
import {
  challengePhase,
  dailyScoringLabel,
  formatLabel,
} from "@/lib/challenges";
import { stakeLabel } from "@/lib/format";
import { challengeSummary } from "@/lib/mission";
import { c, r, s, t } from "@/lib/theme";

interface ChallengePreviewCardProps {
  challenge: Challenge;
  todaySteps: number;
  isHome: boolean;
  now?: number;
  hasUnread?: boolean;
  onPress: () => void;
  onOpen: () => void;
}

export function ChallengePreviewCard({
  challenge,
  todaySteps,
  isHome,
  now = Date.now(),
  hasUnread = false,
  onPress,
  onOpen,
}: ChallengePreviewCardProps) {
  const phase = challengePhase(challenge, now);
  const summary = challengeSummary(challenge, todaySteps, now);
  const toneColor =
    phase === "scheduled"
      ? c.secondary
      : summary.tone === "success"
        ? c.success
        : summary.tone === "danger"
          ? c.danger
          : c.secondary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        isHome && styles.cardHome,
        pressed && styles.cardPressed,
      ]}
    >
      {isHome ? <View style={styles.homeAccent} /> : null}

      <View style={styles.top}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{challenge.name}</Text>
          {hasUnread ? <UnreadDot /> : null}
          {isHome ? <Text style={styles.badge}>On home</Text> : null}
          {phase === "scheduled" ? (
            <Text style={styles.badgeUpcoming}>Upcoming</Text>
          ) : null}
        </View>
        <Pressable onPress={onOpen} hitSlop={12} style={styles.more}>
          <Ionicons name="chevron-forward" size={18} color={c.muted} />
        </Pressable>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.formatPill}>{formatLabel(challenge.format)}</Text>
        {dailyScoringLabel(challenge) ? (
          <Text style={styles.modePill}>{dailyScoringLabel(challenge)}</Text>
        ) : null}
        <Text style={styles.stake}>{stakeLabel(challenge.stakeCents)}</Text>
        {(challenge.participants?.length ?? 0) > 0 ? (
          <Text style={styles.roster}>
            {1 + (challenge.participants?.length ?? 0)} racing
          </Text>
        ) : null}
      </View>

      <View style={styles.summary}>
        <Text style={[styles.headline, { color: toneColor }]}>
          {summary.headline}
        </Text>
        <Text style={styles.subline}>{summary.subline}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: c.surfaceElevated,
    borderRadius: r.lg,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    padding: s.lg,
    gap: 10,
    overflow: "hidden",
  },
  cardHome: {
    borderColor: c.successMuted,
    backgroundColor: c.surface,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  homeAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: c.success,
    borderTopLeftRadius: r.lg,
    borderBottomLeftRadius: r.lg,
  },
  top: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: s.sm,
  },
  more: {
    paddingTop: 2,
  },
  titleRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
    flexWrap: "wrap",
  },
  name: {
    ...t.body,
    color: c.text,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  badge: {
    ...t.label,
    color: c.success,
    letterSpacing: 0.4,
    backgroundColor: c.successDim,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: r.sm,
    overflow: "hidden",
  },
  badgeUpcoming: {
    ...t.label,
    color: c.secondary,
    letterSpacing: 0.4,
    backgroundColor: "rgba(255,255,255,0.05)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: r.sm,
    overflow: "hidden",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: s.sm,
    flexWrap: "wrap",
  },
  formatPill: {
    ...t.caption,
    color: c.secondary,
    backgroundColor: c.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: r.pill,
    overflow: "hidden",
  },
  modePill: {
    ...t.caption,
    color: c.tertiary,
    backgroundColor: "rgba(255,255,255,0.04)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: r.pill,
    overflow: "hidden",
  },
  stake: {
    ...t.small,
    color: c.tertiary,
  },
  roster: {
    ...t.caption,
    color: c.success,
    fontWeight: "600",
  },
  summary: {
    marginTop: 2,
    gap: 3,
    paddingTop: s.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.borderSubtle,
  },
  headline: {
    ...t.body,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  subline: {
    ...t.small,
    color: c.tertiary,
  },
});