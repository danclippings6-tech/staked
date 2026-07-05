import { useCallback, useEffect, useRef } from "react";
import {
  findNodeHandle,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { UserProfile } from "@/lib/profile";
import { ME_ID } from "@/lib/profile";
import { steps } from "@/lib/format";
import { isDailyMission } from "@/lib/mission";
import { ChallengeCompetitionSection } from "@/components/competition/ChallengeCompetitionSection";
import { DailyStandingsBoard } from "@/components/competition/DailyStandingsBoard";
import { ChallengeChatPanel } from "@/components/competition/ChallengeChatPanel";
import { PeopleChatPager } from "@/components/competition/PeopleChatPager";
import type { CompetitorSnapshot } from "@/lib/competitorSnapshots";
import type { ChallengeMessage } from "@/lib/chat";
import type { Challenge } from "@/lib/challenges";
import type { DailyProgress } from "@/lib/dailyProgress";
import { dailyStandings } from "@/lib/dailyStandings";
import type { Mission } from "@/lib/mission";
import { keyboardAvoidOffset, keyboardHideEvent } from "@/lib/keyboard";
import { TodayHero } from "./TodayHero";
import { c, s, t } from "@/lib/theme";

export function TargetProgress({
  mission,
  challenge,
  dailyProgress,
  profiles,
  messages,
  onOpenProfile,
  onSendMessage,
  onChatView,
  onHeroPress,
  chatUnread = false,
  refreshing = false,
  onRefresh,
  competitorSnapshots,
  now = Date.now(),
}: {
  mission: Mission;
  challenge?: Challenge;
  dailyProgress?: DailyProgress | null;
  competitorSnapshots?: Record<string, CompetitorSnapshot>;
  profiles?: Record<string, UserProfile>;
  messages?: ChallengeMessage[];
  onOpenProfile?: (userId: string) => void;
  onSendMessage?: (body: string) => void;
  onChatView?: () => void;
  onHeroPress?: () => void;
  chatUnread?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  now?: number;
}) {
  const insets = useSafeAreaInsets();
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

  if (!isDailyMission(mission)) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.gap}>{steps(mission.todaySteps)}</Text>
        <Text style={styles.gapLabel}>steps today</Text>
      </View>
    );
  }

  const me = profiles?.[ME_ID];
  const standings =
    challenge && dailyProgress
      ? dailyStandings(
          challenge,
          mission.todaySteps,
          mission.targetSteps,
          dailyProgress,
          me,
          competitorSnapshots,
        )
      : null;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={keyboardAvoidOffset(insets.top)}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + s.md },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={c.secondary}
              progressBackgroundColor={c.surface}
            />
          ) : undefined
        }
      >
        <TodayHero
          mission={mission}
          challenge={challenge}
          dailyProgress={dailyProgress}
          onPress={onHeroPress}
        />

        {challenge && (challenge.participants?.length ?? 0) > 0 ? (
          <ChallengeCompetitionSection
            challenge={challenge}
            todaySteps={mission.todaySteps}
            targetSteps={mission.targetSteps}
            dailyProgress={dailyProgress}
            competitorSnapshots={competitorSnapshots}
            profiles={profiles}
            compact
            now={now}
          />
        ) : null}

        {standings && challenge && profiles && onOpenProfile && onSendMessage ? (
          <PeopleChatPager
            onChatView={onChatView}
            chatUnread={chatUnread}
            people={
              <DailyStandingsBoard
                state={standings}
                target={mission.targetSteps}
                profiles={profiles}
                onMemberPress={onOpenProfile}
                compact
                embedded
              />
            }
            chat={
              <View ref={chatPanelRef} collapsable={false}>
                <ChallengeChatPanel
                  challengeId={challenge.id}
                  messages={messages ?? []}
                  profiles={profiles}
                  memberCount={1 + (challenge.participants?.length ?? 0)}
                  onSend={onSendMessage}
                  onOpenProfile={onOpenProfile}
                  onComposerFocus={scrollToComposer}
                  onComposerBlur={scrollToRest}
                  compact
                  embedded
                />
              </View>
            }
          />
        ) : challenge && profiles && onOpenProfile && onSendMessage ? (
          <View ref={chatPanelRef} collapsable={false}>
            <ChallengeChatPanel
              challengeId={challenge.id}
              messages={messages ?? []}
              profiles={profiles}
              memberCount={1 + (challenge.participants?.length ?? 0)}
              onSend={onSendMessage}
              onOpenProfile={onOpenProfile}
              onComposerFocus={scrollToComposer}
              onComposerBlur={scrollToRest}
              compact
            />
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    width: "100%",
  },
  scroll: {
    width: "100%",
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    gap: s.md,
  },
  wrap: {
    alignItems: "center",
    width: "100%",
  },
  gap: {
    ...t.stat,
    color: c.text,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  gapLabel: {
    ...t.caption,
    color: c.secondary,
    textAlign: "center",
  },
});