import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Challenge, ChallengeParticipant } from "@/lib/challenges";
import {
  challengeStartsAt,
  formatStartTime,
  isChallengeScheduled,
  potCents,
} from "@/lib/challenges";
import { competitionState } from "@/lib/competition";
import { scheduledInviteCopy } from "@/lib/invites";
import { keyboardAvoidOffset } from "@/lib/keyboard";
import type { UserProfile } from "@/lib/profile";
import { ScheduledChallengeHero } from "./ScheduledChallengeHero";
import { ScheduledInviteSection } from "./ScheduledInviteSection";
import { c, s } from "@/lib/theme";

export function ScheduledChallengeHome({
  challenge,
  now = Date.now(),
  onUpdateInvites,
  profiles,
  refreshing = false,
  onRefresh,
}: {
  challenge: Challenge;
  now?: number;
  onUpdateInvites?: (participants: ChallengeParticipant[]) => void;
  profiles?: Record<string, UserProfile>;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const startsAt = challengeStartsAt(challenge) ?? now;
  const scheduled = isChallengeScheduled(challenge, now);
  const roster = competitionState(challenge, 0, false, now);
  const participants = challenge.participants ?? [];
  const joined = roster?.total ?? 1 + participants.length;
  const pot = roster?.potCents ?? potCents(challenge);
  const inviteCopy = scheduledInviteCopy(
    participants,
    joined,
    `Starts ${formatStartTime(startsAt)}`,
  );

  if (!scheduled || !onUpdateInvites) {
    return null;
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={keyboardAvoidOffset(insets.top)}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + s.md },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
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
        <ScheduledChallengeHero
          challenge={challenge}
          joined={joined}
          potCents={pot}
          statusLine={inviteCopy.note}
          ready={inviteCopy.ready}
          now={now}
        />

        <ScheduledInviteSection
          challenge={challenge}
          participants={participants}
          onUpdateInvites={onUpdateInvites}
          profiles={profiles}
        />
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
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    flexGrow: 1,
    gap: s.md,
  },
});