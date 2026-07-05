import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ChallengePreviewCard } from "@/components/challenges/ChallengePreviewCard";
import { ScreenBackdrop } from "@/components/ui/ScreenBackdrop";
import { challengePhase } from "@/lib/challenges";
import { unreadMessageCount } from "@/lib/chat";
import { useStore } from "@/lib/store";
import { c, s, t } from "@/lib/theme";

export default function ChallengesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [now, setNow] = useState(Date.now());

  const challenges = useStore((st) => st.challenges);
  const homeId = useStore((st) => st.homeChallengeId);
  const todaySteps = useStore((st) => st.todaySteps);
  const messages = useStore((st) => st.messages);
  const chatReadAt = useStore((st) => st.chatReadAt);
  const setHome = useStore((st) => st.setHomeChallenge);
  const refreshCompetitors = useStore((st) => st.refreshCompetitors);

  const open = challenges.filter((ch) => challengePhase(ch, now) !== "ended");
  const inProgress = open.filter((ch) => challengePhase(ch, now) === "live");
  const startingSoon = open.filter(
    (ch) => challengePhase(ch, now) === "scheduled",
  );

  useEffect(() => {
    refreshCompetitors();
    const clock = setInterval(() => setNow(Date.now()), 30_000);
    const rivals = setInterval(() => refreshCompetitors(), 30 * 60_000);
    return () => {
      clearInterval(clock);
      clearInterval(rivals);
    };
  }, [refreshCompetitors]);

  function pick(id: string) {
    setHome(id);
    void Haptics.selectionAsync();
    router.replace("/");
  }

  function unreadFor(challengeId: string) {
    return unreadMessageCount(
      messages[challengeId] ?? [],
      chatReadAt[challengeId] ?? 0,
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12 }]}>
      <ScreenBackdrop />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={22} color={c.secondary} />
        </Pressable>
        <Text style={styles.title}>Your challenges</Text>
        <Pressable onPress={() => router.push("/create")} hitSlop={12}>
          <Text style={styles.newBtn}>New</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {open.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No active challenges</Text>
            <Text style={styles.emptySub}>
              Start a daily target or step race with friends.
            </Text>
            <Pressable
              onPress={() => router.push("/create")}
              style={styles.emptyBtn}
            >
              <Text style={styles.emptyBtnText}>New challenge</Text>
            </Pressable>
          </View>
        ) : null}

        {inProgress.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>In progress</Text>
            {inProgress.map((ch) => (
              <ChallengePreviewCard
                key={ch.id}
                challenge={ch}
                todaySteps={todaySteps}
                isHome={ch.id === homeId}
                now={now}
                hasUnread={unreadFor(ch.id) > 0}
                onPress={() => pick(ch.id)}
                onOpen={() => router.push(`/challenge/${ch.id}` as never)}
              />
            ))}
          </View>
        ) : null}

        {startingSoon.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Starting soon</Text>
            {startingSoon.map((ch) => (
              <ChallengePreviewCard
                key={ch.id}
                challenge={ch}
                todaySteps={todaySteps}
                isHome={ch.id === homeId}
                now={now}
                hasUnread={unreadFor(ch.id) > 0}
                onPress={() => pick(ch.id)}
                onOpen={() => router.push(`/challenge/${ch.id}` as never)}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: c.bg,
    paddingHorizontal: s.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: s.sm,
  },
  title: {
    ...t.hero,
    color: c.text,
    fontWeight: "600",
    letterSpacing: -0.4,
  },
  newBtn: {
    ...t.caption,
    color: c.bg,
    fontWeight: "700",
    backgroundColor: c.success,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    overflow: "hidden",
  },
  list: {
    marginTop: s.md,
    gap: s.xl,
  },
  section: {
    gap: s.md,
  },
  sectionLabel: {
    ...t.label,
    color: c.tertiary,
    letterSpacing: 0.6,
  },
  empty: {
    alignItems: "center",
    paddingTop: s.xxl,
    paddingHorizontal: s.lg,
    gap: s.md,
  },
  emptyTitle: {
    ...t.hero,
    color: c.text,
    textAlign: "center",
  },
  emptySub: {
    ...t.body,
    color: c.tertiary,
    textAlign: "center",
  },
  emptyBtn: {
    marginTop: s.sm,
    backgroundColor: c.success,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 100,
  },
  emptyBtnText: {
    ...t.caption,
    color: c.bg,
    fontWeight: "700",
  },
});