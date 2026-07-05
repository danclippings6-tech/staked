import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  findNodeHandle,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ChallengeLiveHero } from "@/components/challenge/ChallengeLiveHero";
import { ChallengeRemovalSection } from "@/components/challenges/ChallengeRemovalSection";
import { ScheduledChallengeHero } from "@/components/home/ScheduledChallengeHero";
import { ScheduledInviteSection } from "@/components/home/ScheduledInviteSection";
import { useStore } from "@/lib/store";
import { CompetitionBoard } from "@/components/competition/CompetitionBoard";
import { DailyStandingsBoard } from "@/components/competition/DailyStandingsBoard";
import { ChallengeCompetitionSection } from "@/components/competition/ChallengeCompetitionSection";
import { PeopleChatPager } from "@/components/competition/PeopleChatPager";

import {
  dailyRuleCopy,
  FORMAT_META,
  challengeStartsAt,
  formatStartTime,
  isChallengeScheduled,
  potCents,
} from "@/lib/challenges";
import { competitionState } from "@/lib/competition";
import { steps, stepsFull } from "@/lib/format";
import { ChallengeChatPanel } from "@/components/competition/ChallengeChatPanel";


import {
  dailyProgress as getDailyProgress,
  dailyChallengeStatsLine,
} from "@/lib/dailyProgress";
import { unreadMessageCount } from "@/lib/chat";
import { dailyStandings } from "@/lib/dailyStandings";
import { scheduledInviteCopy } from "@/lib/invites";
import { ME_ID } from "@/lib/profile";
import {
  deadlineClock,
  msUntilMidnight,
} from "@/lib/mission";
import { keyboardAvoidOffset, keyboardHideEvent } from "@/lib/keyboard";
import { c, s, t } from "@/lib/theme";

export default function ChallengeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [now, setNow] = useState(Date.now());
  const scrollRef = useRef<ScrollView>(null);
  const chatPanelRef = useRef<View>(null);

  const scrollToRest = useCallback(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const scrollToComposer = useCallback((composer?: View | null) => {
    const scroll = scrollRef.current;
    const target = composer ?? chatPanelRef.current;
    const scrollNode = scroll ? findNodeHandle(scroll) : null;
    if (!scroll || !target || !scrollNode) {
      scroll?.scrollToEnd({ animated: true });
      return;
    }
    target.measureLayout(
      scrollNode,
      (_x, y, _w, h) => {
        scroll.scrollTo({ y: Math.max(0, y + h - 16), animated: true });
      },
      () => scroll.scrollToEnd({ animated: true }),
    );
  }, []);

  useEffect(() => {
    const hideSub = Keyboard.addListener(keyboardHideEvent(), scrollToRest);
    return () => hideSub.remove();
  }, [scrollToRest]);
  const ch = useStore((st) => st.challenges.find((x) => x.id === id));
  const homeId = useStore((st) => st.homeChallengeId);
  const todaySteps = useStore((st) => st.todaySteps);
  const stepHistory = useStore((st) => st.stepHistory);
  const healthSource = useStore((st) => st.healthSource);
  const profiles = useStore((st) => st.profiles);
  const messages = useStore((st) => st.messages);
  const chatReadAt = useStore((st) => st.chatReadAt);
  const markChatRead = useStore((st) => st.markChatRead);
  const setHome = useStore((st) => st.setHomeChallenge);
  const removeChallenge = useStore((st) => st.removeChallenge);
  const voteToCancelChallenge = useStore((st) => st.voteToCancelChallenge);
  const sendMessage = useStore((st) => st.sendMessage);
  const updateChallengeInvites = useStore((st) => st.updateChallengeInvites);
  const competitorSnapshots = useStore((st) => st.competitorSnapshots);
  const refreshCompetitors = useStore((st) => st.refreshCompetitors);

  useEffect(() => {
    refreshCompetitors();
    const clock = setInterval(() => setNow(Date.now()), 30_000);
    const rivals = setInterval(() => refreshCompetitors(), 30 * 60_000);
    return () => {
      clearInterval(clock);
      clearInterval(rivals);
    };
  }, [refreshCompetitors]);

  if (!ch) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>Not found</Text>
      </View>
    );
  }

  const isHome = ch.id === homeId;
  const meta = FORMAT_META[ch.format];
  const isDaily = ch.format === "daily";
  const isBattle = ch.format === "race";
  const scheduled = isChallengeScheduled(ch, now);
  const startsAt = challengeStartsAt(ch) ?? now;
  const competition = competitionState(
    ch,
    todaySteps,
    !scheduled,
    now,
    competitorSnapshots,
  );
  const streak = isDaily
    ? getDailyProgress(ch, todaySteps, now, stepHistory, healthSource)
    : null;
  const me = profiles[ME_ID];
  const dailyBoard =
    isDaily && streak
      ? dailyStandings(
          ch,
          todaySteps,
          ch.dailyTarget ?? 10_000,
          streak,
          me,
          competitorSnapshots,
        )
      : null;
  const participants = ch.participants ?? [];
  const memberCount = 1 + participants.length;
  const inviteCopy = scheduled
    ? scheduledInviteCopy(
        participants,
        memberCount,
        `Starts ${formatStartTime(startsAt)}`,
      )
    : null;
  const challengeMessages = id ? (messages[id] ?? []) : [];
  const chatUnread =
    id != null &&
    unreadMessageCount(challengeMessages, chatReadAt[id] ?? 0) > 0;

  function openProfile(userId: string) {
    router.push(`/profile/${userId}` as never);
  }
  function trackOnHome() {
    if (!id) return;
    setHome(id);
    void Haptics.selectionAsync();
    router.back();
  }

  function handleRemove() {
    if (!id) return;
    removeChallenge(id);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/challenges" as never);
  }

  function handleVoteCancel() {
    if (!id) return;
    voteToCancelChallenge(id);
    void Haptics.selectionAsync();
    const stillThere = useStore.getState().challenges.some((c) => c.id === id);
    if (!stillThere) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/challenges" as never);
    }
  }

  const progressBody = (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={keyboardAvoidOffset(insets.top, 40)}
    >
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={{
        paddingBottom: insets.bottom + 32,
        gap: s.md,
      }}
      showsVerticalScrollIndicator={false}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
    >
        {!scheduled && isDaily && streak ? (
          <ChallengeLiveHero
            challenge={ch}
            joined={memberCount}
            heroValue={stepsFull(todaySteps)}
            heroLabel={`steps today · ${deadlineClock(msUntilMidnight(now))} left`}
            footer={dailyChallengeStatsLine(ch, streak)}
            now={now}
          />
        ) : null}

        {!scheduled && isBattle && competition?.started ? (
          <ChallengeLiveHero
            challenge={ch}
            joined={memberCount}
            heroValue={deadlineClock(ch.endsAt - now)}
            heroLabel="time left"
            footer={
              competition.leading
                ? `Leading by ${steps(competition.leadBy)}`
                : `${steps(competition.leadBy)} behind ${competition.topRival?.name}`
            }
            now={now}
          />
        ) : null}

        {!scheduled && (ch.participants?.length ?? 0) > 0 ? (
          <ChallengeCompetitionSection
            challenge={ch}
            todaySteps={todaySteps}
            targetSteps={ch.dailyTarget ?? 10_000}
            dailyProgress={streak}
            competitorSnapshots={competitorSnapshots}
            profiles={profiles}
            now={now}
          />
        ) : null}

        {isDaily && streak && id && !scheduled ? (
          <View style={styles.streakBlock}>
            {dailyBoard ? (
              <PeopleChatPager
                onChatView={() => markChatRead(id)}
                chatUnread={chatUnread}
                people={
                  <DailyStandingsBoard
                    state={dailyBoard}
                    target={ch.dailyTarget ?? 10_000}
                    profiles={profiles}
                    onMemberPress={openProfile}
                    embedded
                  />
                }
                chat={
                  <View ref={chatPanelRef} collapsable={false}>
                    <ChallengeChatPanel
                      challengeId={id}
                      messages={challengeMessages}
                      profiles={profiles}
                      memberCount={memberCount}
                      onSend={(body) => sendMessage(id, body)}
                      onOpenProfile={openProfile}
                      onComposerFocus={scrollToComposer}
                      onComposerBlur={scrollToRest}
                      embedded
                    />
                  </View>
                }
              />
            ) : (
              <View ref={chatPanelRef} collapsable={false}>
                <ChallengeChatPanel
                  challengeId={id}
                  messages={challengeMessages}
                  profiles={profiles}
                  memberCount={memberCount}
                  onSend={(body) => sendMessage(id, body)}
                  onOpenProfile={openProfile}
                  onComposerFocus={scrollToComposer}
                  onComposerBlur={scrollToRest}
                />
              </View>
            )}
          </View>
        ) : scheduled && inviteCopy ? (
          <>
            <ScheduledChallengeHero
              challenge={ch}
              joined={memberCount}
              potCents={competition?.potCents ?? potCents(ch)}
              statusLine={inviteCopy.note}
              ready={inviteCopy.ready}
              now={now}
            />
            <ScheduledInviteSection
              challenge={ch}
              participants={participants}
              profiles={profiles}
              onUpdateInvites={(next) => id && updateChallengeInvites(id, next)}
            />
          </>
        ) : isBattle && competition?.started ? (
          <View style={styles.raceBlock}>
            <CompetitionBoard state={competition} />
          </View>
        ) : null}

        <View style={styles.rules}>
          <Text style={styles.rulesTitle}>How it works</Text>
          <Text style={styles.rulesBody}>
            {isDaily ? dailyRuleCopy(ch) : meta.rule}
          </Text>
        </View>

        {!isHome ? (
          <Pressable onPress={trackOnHome} style={styles.trackBtn}>
            <Text style={styles.trackBtnText}>Switch to this</Text>
          </Pressable>
        ) : (
          <Text style={styles.tracking}>Active</Text>
        )}

        <ChallengeRemovalSection
          challenge={ch}
          now={now}
          onRemove={handleRemove}
          onVoteCancel={handleVoteCancel}
        />
    </ScrollView>
    </KeyboardAvoidingView>
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12 }]}>
      <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
        <Ionicons name="chevron-back" size={22} color={c.secondary} />
      </Pressable>

      {progressBody}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: c.bg,
    paddingHorizontal: s.lg,
    paddingBottom: 0,
  },
  flex: {
    flex: 1,
  },
  missing: {
    flex: 1,
    backgroundColor: c.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  missingText: {
    color: c.text,
  },
  back: {
    marginBottom: s.lg,
  },
  rules: {
    marginTop: s.lg,
    paddingTop: s.lg,
    borderTopWidth: 1,
    borderTopColor: c.border,
    gap: s.sm,
  },
  rulesTitle: {
    ...t.caption,
    color: c.text,
  },
  rulesBody: {
    ...t.body,
    color: c.secondary,
  },
  trackBtn: {
    marginTop: s.xl,
    backgroundColor: c.text,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  trackBtnText: {
    ...t.caption,
    color: c.bg,
  },
  tracking: {
    ...t.caption,
    color: c.tertiary,
    textAlign: "center",
    marginTop: s.xl,
  },
  raceBlock: {
    width: "100%",
  },
  streakBlock: {
    paddingBottom: s.sm,
  },
  inviteBlock: {
    gap: s.sm,
  },
  inviteTitle: {
    ...t.caption,
    color: c.text,
    fontWeight: "600",
  },
  inviteNote: {
    ...t.small,
    color: c.tertiary,
    lineHeight: 18,
  },
  inviteNoteReady: {
    color: c.success,
  },
  youRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: s.sm,
    borderRadius: 12,
    backgroundColor: c.surfaceElevated,
    borderWidth: 1,
    borderColor: c.borderSubtle,
  },
  youName: {
    ...t.caption,
    color: c.text,
    fontWeight: "600",
  },
  youStake: {
    ...t.caption,
    color: c.secondary,
    fontVariant: ["tabular-nums"],
  },
});