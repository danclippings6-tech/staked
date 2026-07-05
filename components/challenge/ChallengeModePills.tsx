import { StyleSheet, Text, View } from "react-native";
import type { Challenge, ChallengeFormat, DailyScoring } from "@/lib/challenges";
import {
  DAILY_SCORING_META,
  dailyScoringMode,
  FORMAT_META,
} from "@/lib/challenges";
import type { CreateAccent } from "@/lib/createAccents";
import { r, t } from "@/lib/theme";

export function ChallengeModePills({
  format,
  dailyScoring,
  accent,
  ruleAccent,
}: {
  format: ChallengeFormat;
  dailyScoring: DailyScoring;
  accent: CreateAccent;
  ruleAccent: CreateAccent;
}) {
  const scoringMeta = DAILY_SCORING_META[dailyScoring];

  return (
    <View style={styles.row}>
      <ModePill
        label={format === "daily" ? scoringMeta.label : FORMAT_META.race.label}
        tone={accent}
      />
      {format === "daily" && dailyScoring === "survivor" ? (
        <ModePill label="Miss = out" tone={ruleAccent} />
      ) : null}
    </View>
  );
}

export function ChallengeModePillsFromChallenge({
  challenge,
  accent,
  ruleAccent,
}: {
  challenge: Challenge;
  accent: CreateAccent;
  ruleAccent: CreateAccent;
}) {
  return (
    <ChallengeModePills
      format={challenge.format}
      dailyScoring={dailyScoringMode(challenge)}
      accent={accent}
      ruleAccent={ruleAccent}
    />
  );
}

function ModePill({ label, tone }: { label: string; tone: CreateAccent }) {
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: tone.dim, borderColor: tone.border },
      ]}
    >
      <Text style={[styles.text, { color: tone.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "center",
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: r.pill,
    borderWidth: 1,
    overflow: "hidden",
  },
  text: {
    ...t.caption,
    fontWeight: "600",
  },
});