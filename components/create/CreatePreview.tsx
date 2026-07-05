import { StyleSheet, Text, TextInput, View } from "react-native";
import { AnimatedStat } from "@/components/ui/AnimatedStat";
import { ChallengeHeroShell } from "@/components/challenge/ChallengeHeroShell";
import { ChallengeMetaPill } from "@/components/challenge/ChallengeMetaPill";
import { ChallengeModePills } from "@/components/challenge/ChallengeModePills";
import type { ChallengeFormat, DailyScoring } from "@/lib/challenges";
import { previewAccent, STAKE_ACCENT } from "@/lib/createAccents";
import { money, steps } from "@/lib/format";
import { c, t } from "@/lib/theme";

export interface SetupStep {
  label: string;
  done: boolean;
}

export function CreatePreview({
  nameInput,
  onNameChange,
  suggestedName,
  format,
  dailyScoring,
  dailyTarget,
  durationDays,
  stakeCents,
  inviteCount = 0,
  schedule,
  previewPot,
  heroValue,
  heroLabel,
  setupSteps,
  ready,
}: {
  nameInput: string;
  onNameChange: (value: string) => void;
  suggestedName: string;
  format: ChallengeFormat;
  dailyScoring: DailyScoring;
  dailyTarget: number | null;
  durationDays: number | null;
  stakeCents: number | null;
  inviteCount?: number;
  schedule: string | null;
  previewPot: number | null;
  heroValue: string;
  heroLabel: string;
  setupSteps: SetupStep[];
  ready: boolean;
}) {
  const accent = previewAccent(format, dailyScoring);
  const ruleAccent = accent;
  const doneCount = setupSteps.filter((step) => step.done).length;
  const progress = setupSteps.length ? doneCount / setupSteps.length : 0;

  const heroColor =
    previewPot != null && previewPot > 0 ? STAKE_ACCENT.color : accent.color;

  return (
    <ChallengeHeroShell
      accent={accent}
      ready={ready}
      banner={
        <>
          <ChallengeModePills
            format={format}
            dailyScoring={dailyScoring}
            accent={accent}
            ruleAccent={ruleAccent}
          />
          <TextInput
            value={nameInput}
            onChangeText={onNameChange}
            placeholder={suggestedName}
            placeholderTextColor={c.muted}
            style={styles.nameInput}
            maxLength={40}
            autoCapitalize="words"
          />
        </>
      }
    >
      <View style={styles.heroBlock}>
        <AnimatedStat
          value={heroValue}
          style={[styles.heroValue, { color: heroColor }]}
        />
        <Text style={styles.heroLabel}>{heroLabel}</Text>
      </View>

      <View style={styles.metaRow}>
        {format === "daily" && dailyTarget ? (
          <ChallengeMetaPill label={`${steps(dailyTarget)}/day`} tone={accent} />
        ) : null}
        {format === "daily" && durationDays ? (
          <ChallengeMetaPill label={`${durationDays} days`} tone={accent} />
        ) : null}
        {stakeCents != null ? (
          <ChallengeMetaPill
            label={stakeCents === 0 ? "Free" : money(stakeCents)}
            tone={stakeCents > 0 ? "stake" : "neutral"}
          />
        ) : null}
        <ChallengeMetaPill
          label={inviteCount === 0 ? "Solo" : `${inviteCount + 1} in`}
          tone={inviteCount > 0 ? accent : "neutral"}
        />
      </View>

      {schedule ? <Text style={styles.schedule}>{schedule}</Text> : null}
      {previewPot != null && previewPot > 0 ? (
        <Text style={[styles.potLine, { color: STAKE_ACCENT.color }]}>
          {money(previewPot)} pot · {inviteCount + 1} in
        </Text>
      ) : null}

      <View style={styles.progressWrap}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.round(progress * 100)}%`,
                backgroundColor: accent.color,
                opacity: ready ? 1 : 0.75,
              },
            ]}
          />
        </View>
        <Text
          style={[
            styles.progressLabel,
            ready && { color: accent.color },
          ]}
        >
          {ready ? "Ready to launch" : `${doneCount} of ${setupSteps.length} set`}
        </Text>
      </View>
    </ChallengeHeroShell>
  );
}

const styles = StyleSheet.create({
  nameInput: {
    ...t.hero,
    fontSize: 24,
    lineHeight: 30,
    color: c.text,
    padding: 0,
    margin: 0,
    textAlign: "center",
    letterSpacing: -0.4,
  },
  heroBlock: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 2,
  },
  heroValue: {
    fontSize: 48,
    fontWeight: "300",
    letterSpacing: -2.2,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  heroLabel: {
    ...t.small,
    color: c.tertiary,
    letterSpacing: 0.2,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "center",
  },
  schedule: {
    ...t.caption,
    color: c.muted,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  potLine: {
    ...t.small,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  progressWrap: {
    width: "100%",
    gap: 6,
    paddingTop: 2,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: c.progressTrack,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressLabel: {
    ...t.label,
    color: c.muted,
    textAlign: "center",
    fontSize: 11,
  },
});