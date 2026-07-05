import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Challenge, ChallengeParticipant } from "@/lib/challenges";
import { isChallengeScheduled } from "@/lib/challenges";
import type { UserProfile } from "@/lib/profile";
import type { ChallengeMessage } from "@/lib/chat";
import { ScheduledChallengeHome } from "./ScheduledChallengeHome";
import type { DailyProgress } from "@/lib/dailyProgress";
import type { HealthSource } from "@/lib/health";
import type { StepHistory } from "@/lib/stepHistory";
import type { CompetitorSnapshot } from "@/lib/competitorSnapshots";
import {
  isDailyMission,
  isStepBattleMission,
  type Mission,
} from "@/lib/mission";
import { RaceHero } from "./RaceHero";
import { TargetProgress } from "./TargetProgress";
import { s } from "@/lib/theme";

export function HomeHero({
  mission,
  challenge,
  dailyProgress,
  stepHistory,
  healthSource,
  profiles,
  messages,
  onOpenProfile,
  onSendMessage,
  onChatView,
  onHeroPress,
  onUpdateInvites,
  chatUnread = false,
  refreshing = false,
  onRefresh,
  competitorSnapshots,
  now = Date.now(),
}: {
  mission: Mission;
  challenge: Challenge;
  dailyProgress?: DailyProgress | null;
  stepHistory?: StepHistory;
  healthSource?: HealthSource;
  profiles?: Record<string, UserProfile>;
  messages?: ChallengeMessage[];
  onOpenProfile?: (userId: string) => void;
  onSendMessage?: (body: string) => void;
  onChatView?: () => void;
  onHeroPress?: () => void;
  onUpdateInvites?: (participants: ChallengeParticipant[]) => void;
  chatUnread?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  competitorSnapshots?: Record<string, CompetitorSnapshot>;
  now?: number;
}) {
  const insets = useSafeAreaInsets();

  if (isChallengeScheduled(challenge, now)) {
    return (
      <ScheduledChallengeHome
        challenge={challenge}
        now={now}
        onUpdateInvites={onUpdateInvites}
        profiles={profiles}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    );
  }
  if (isDailyMission(mission)) {
    return (
      <TargetProgress
        mission={mission}
        challenge={challenge}
        dailyProgress={dailyProgress}
        profiles={profiles}
        messages={messages}
        onOpenProfile={onOpenProfile}
        onSendMessage={onSendMessage}
        onChatView={onChatView}
        onHeroPress={onHeroPress}
        chatUnread={chatUnread}
        refreshing={refreshing}
        onRefresh={onRefresh}
        competitorSnapshots={competitorSnapshots}
        now={now}
      />
    );
  }
  if (isStepBattleMission(mission)) {
    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + s.md },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <RaceHero
          mission={mission}
          challenge={challenge}
          competitorSnapshots={competitorSnapshots}
          profiles={profiles}
          now={now}
        />
      </ScrollView>
    );
  }
  return (
    <TargetProgress
      mission={mission}
      challenge={challenge}
      dailyProgress={dailyProgress}
      competitorSnapshots={competitorSnapshots}
      profiles={profiles}
      messages={messages}
      onOpenProfile={onOpenProfile}
      onSendMessage={onSendMessage}
      onChatView={onChatView}
      onHeroPress={onHeroPress}
      chatUnread={chatUnread}
      refreshing={refreshing}
      onRefresh={onRefresh}
      now={now}
    />
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    flexGrow: 1,
    gap: s.md,
  },
});