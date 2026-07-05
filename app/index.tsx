import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { HomeChallengePager } from "@/components/home/HomeChallengePager";
import { HomeHero } from "@/components/home/HomeHero";
import { Avatar } from "@/components/profile/Avatar";
import { ScreenBackdrop } from "@/components/ui/ScreenBackdrop";
import type { Challenge } from "@/lib/challenges";
import {
  missionFromChallenge,
  selectHomeChallenge,
  useStore,
} from "@/lib/store";
import { requestHealthAuthorization } from "@/lib/health";
import { dailyProgress as getDailyProgress } from "@/lib/dailyProgress";
import { hitTargetToday, isDailyMission } from "@/lib/mission";
import { unreadMessageCount } from "@/lib/chat";
import { ME_ID } from "@/lib/profile";
import { COMPETITOR_REFRESH_MS } from "@/lib/competitorSnapshots";
import { healthSourceLabel } from "@/lib/health";
import { updatedLabel } from "@/lib/mission";
import { c, s, t } from "@/lib/theme";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [now, setNow] = useState(Date.now());
  const [refreshing, setRefreshing] = useState(false);
  const wasDone = useRef(false);

  const todaySteps = useStore((st) => st.todaySteps);
  const lastSyncedAt = useStore((st) => st.lastSyncedAt);
  const stepHistory = useStore((st) => st.stepHistory);
  const healthSource = useStore((st) => st.healthSource);
  const challenges = useStore((st) => st.challenges);
  const homeChallengeId = useStore((st) => st.homeChallengeId);
  const profiles = useStore((st) => st.profiles);
  const messages = useStore((st) => st.messages);
  const chatReadAt = useStore((st) => st.chatReadAt);
  const sendMessage = useStore((st) => st.sendMessage);
  const markChatRead = useStore((st) => st.markChatRead);
  const updateChallengeInvites = useStore((st) => st.updateChallengeInvites);
  const setHomeChallenge = useStore((st) => st.setHomeChallenge);
  const refreshSteps = useStore((st) => st.refreshSteps);
  const refreshCompetitors = useStore((st) => st.refreshCompetitors);
  const competitorSnapshots = useStore((st) => st.competitorSnapshots);
  const me = profiles[ME_ID];

  const challenge = useMemo(
    () => selectHomeChallenge(challenges, homeChallengeId),
    [challenges, homeChallengeId],
  );

  const mission = useMemo(
    () => missionFromChallenge(challenge, todaySteps, lastSyncedAt, now),
    [challenge, todaySteps, lastSyncedAt, now],
  );

  const daily = isDailyMission(mission);
  const done = daily && hitTargetToday(mission);
  const liveChallenges = useMemo(
    () =>
      challenges.filter(
        (ch) => ch.status === "live" || ch.status === "scheduled",
      ),
    [challenges],
  );
  useEffect(() => {
    void requestHealthAuthorization().then(() => {
      void refreshSteps();
      refreshCompetitors({ force: true });
    });
    const clock = setInterval(() => setNow(Date.now()), 60_000);
    const sync = setInterval(() => void refreshSteps(), 5 * 60_000);
    const rivals = setInterval(
      () => refreshCompetitors(),
      COMPETITOR_REFRESH_MS,
    );
    return () => {
      clearInterval(clock);
      clearInterval(sync);
      clearInterval(rivals);
    };
  }, [refreshSteps, refreshCompetitors]);

  useEffect(() => {
    if (done && !wasDone.current) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    wasDone.current = done;
  }, [done]);

  function openProfile(userId: string) {
    router.push(`/profile/${userId}` as never);
  }

  function renderHomePage(ch: Challenge) {
    const chMission = missionFromChallenge(
      ch,
      todaySteps,
      lastSyncedAt,
      now,
    );
    const chDaily = isDailyMission(chMission);
    const chStreak = chDaily
      ? getDailyProgress(ch, todaySteps, now, stepHistory, healthSource)
      : null;
    const chMessages = messages[ch.id] ?? [];
    const chUnread = unreadMessageCount(
      chMessages,
      chatReadAt[ch.id] ?? 0,
    );

    return (
      <HomeHero
        mission={chMission}
        challenge={ch}
        dailyProgress={chStreak}
        stepHistory={stepHistory}
        healthSource={healthSource}
        profiles={profiles}
        messages={chMessages}
        onOpenProfile={openProfile}
        onSendMessage={(body) => sendMessage(ch.id, body)}
        onChatView={() => markChatRead(ch.id)}
        chatUnread={chUnread > 0}
        onUpdateInvites={(participants) =>
          updateChallengeInvites(ch.id, participants)
        }
        onHeroPress={() => router.push(`/challenge/${ch.id}` as never)}
        competitorSnapshots={competitorSnapshots}
        refreshing={refreshing}
        onRefresh={() => void pullRefresh()}
        now={now}
      />
    );
  }

  async function pullRefresh() {
    setRefreshing(true);
    await refreshSteps({ force: true });
    refreshCompetitors({ force: true });
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefreshing(false);
  }

  const syncLabel = updatedLabel(lastSyncedAt, now);
  const sourceLabel = healthSourceLabel(healthSource);

  return (
    <View style={[styles.root, { paddingTop: insets.top + s.sm }]}>
      <ScreenBackdrop />

      <View style={styles.header}>
        <View style={styles.topBar}>
          <View style={[styles.barEnd, styles.barStart]}>
            <Pressable onPress={() => openProfile(ME_ID)} hitSlop={10}>
              <Avatar
                name={me?.name ?? "You"}
                color={me?.color ?? c.text}
                uri={me?.avatarUri}
                size={32}
              />
            </Pressable>
            <Pressable
              onPress={() => router.push("/challenges" as never)}
              hitSlop={8}
              style={({ pressed }) => [pressed && styles.iconBtnPressed]}
            >
              <Ionicons name="layers-outline" size={20} color={c.secondary} />
            </Pressable>
          </View>

          <View style={styles.titleCol} pointerEvents="box-none">
            <Pressable onPress={() => router.push("/challenges" as never)} hitSlop={8}>
              <Text style={styles.wordmark}>Staked</Text>
              <Text style={styles.syncLine}>
                {syncLabel}
                {sourceLabel ? ` · ${sourceLabel}` : ""}
              </Text>
            </Pressable>
          </View>

          <View style={[styles.barEnd, styles.barEndRight]}>
            <Pressable
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push("/create" as never);
              }}
              style={({ pressed }) => [
                styles.createBtn,
                pressed && styles.createBtnPressed,
              ]}
              hitSlop={8}
              accessibilityLabel="New challenge"
            >
              <Ionicons name="add" size={24} color={c.secondary} />
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.hero}>
          <HomeChallengePager
            challenges={liveChallenges}
            activeId={challenge.id}
            onActive={setHomeChallenge}
          >
            {renderHomePage}
          </HomeChallengePager>
        </View>
      </View>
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
    zIndex: 1,
    marginBottom: s.md,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 36,
  },
  barEnd: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  barStart: {
    justifyContent: "flex-start",
  },
  barEndRight: {
    justifyContent: "flex-end",
  },
  titleCol: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  wordmark: {
    fontSize: 19,
    fontWeight: "700",
    color: c.text,
    letterSpacing: 0.4,
  },
  syncLine: {
    ...t.label,
    fontSize: 10,
    color: c.muted,
    marginTop: 1,
    textAlign: "center",
  },
  iconBtnPressed: {
    opacity: 0.7,
  },
  body: {
    flex: 1,
  },
  hero: {
    flex: 1,
    paddingTop: s.xs,
  },
  createBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  createBtnPressed: {
    transform: [{ scale: 0.94 }],
    opacity: 0.9,
  },
});