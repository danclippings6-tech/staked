import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { CreatePreview } from "@/components/create/CreatePreview";
import { CreateSection } from "@/components/create/CreateSection";
import { SimpleFriendInvite } from "@/components/create/SimpleFriendInvite";
import {
  CREATE_KEYBOARD_DONE_ID,
  KeyboardDoneAccessory,
} from "@/components/create/KeyboardDoneAccessory";
import { DailyStartEditor } from "@/components/create/DailyStartEditor";
import { OptionCard } from "@/components/create/OptionCard";
import {
  DEFAULT_RACE_PLAN,
  RaceWindowEditor,
  raceWindowValid,
} from "@/components/create/RaceWindowEditor";
import { racePlanById, type RacePlanId } from "@/lib/racePlans";
import { dayStart } from "@/lib/dailyProgress";
import { useStore } from "@/lib/store";
import {
  DAILY_SCORING_META,
  FORMAT_META,
  type ChallengeFormat,
  type ChallengeParticipant,
  type DailyScoring,
  defaultName,
  endsAtForDaily,
  formatShortDate,
  formatStartTime,
  potCents,
} from "@/lib/challenges";
import {
  money,
  parseDaysInput,
  parseStakeInput,
  parseStepsInput,
  steps,
} from "@/lib/format";
import { ScreenBackdrop } from "@/components/ui/ScreenBackdrop";
import {
  previewAccent,
  STAKE_ACCENT,
  type CreateAccent,
} from "@/lib/createAccents";
import { c, r, s, t } from "@/lib/theme";

const STEP_PRESETS = [8_000, 10_000, 12_000, 15_000] as const;
const DAY_PRESETS = [7, 14, 30] as const;
const STAKE_PRESETS = [0, 500, 1000, 2500] as const;

function Chip({
  label,
  on,
  onPress,
  accent,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  accent: CreateAccent;
}) {
  return (
    <Pressable
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={[
        styles.chip,
        on && {
          borderColor: accent.border,
          backgroundColor: accent.dim,
        },
      ]}
    >
      <Text
        style={[styles.chipText, on && { color: accent.color, fontWeight: "700" }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function CreateScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const addChallenge = useStore((st) => st.addChallenge);

  const [format, setFormat] = useState<ChallengeFormat>("daily");
  const [dailyScoring, setDailyScoring] = useState<DailyScoring>("survivor");
  const [nameInput, setNameInput] = useState("");
  const [targetInput, setTargetInput] = useState("10000");
  const [daysInput, setDaysInput] = useState("30");
  const [stakeInput, setStakeInput] = useState("10");
  const [dailyStartMs, setDailyStartMs] = useState(() => dayStart(Date.now()));
  const [racePlanId, setRacePlanId] = useState<RacePlanId>(DEFAULT_RACE_PLAN);
  const [invites, setInvites] = useState<ChallengeParticipant[]>([]);
  const dailyTarget = useMemo(() => {
    if (format !== "daily") return 10_000;
    return parseStepsInput(targetInput);
  }, [format, targetInput]);

  const durationDays = useMemo(() => {
    if (format !== "daily") return null;
    return parseDaysInput(daysInput);
  }, [format, daysInput]);

  const stakeCents = useMemo(() => parseStakeInput(stakeInput), [stakeInput]);

  const racePlan = useMemo(() => racePlanById(racePlanId), [racePlanId]);
  const raceStartMs = racePlan.startNow ? Date.now() : racePlan.startsAt;
  const raceEndMs = raceStartMs + racePlan.durationHours * 3600_000;
  const raceValid = format !== "race" || raceWindowValid(racePlanId);

  const startNow = dailyStartMs === dayStart(Date.now());

  const schedule = useMemo(() => {
    if (format === "daily" && durationDays) {
      const startLine = startNow
        ? "Starts today"
        : `Starts ${formatStartTime(dailyStartMs)}`;
      return `${startLine} · ${durationDays} days · ends ${formatShortDate(endsAtForDaily(dailyStartMs, durationDays))}`;
    }
    if (format === "race" && raceValid) return racePlan.detail;
    return null;
  }, [format, durationDays, raceValid, startNow, racePlan, dailyStartMs]);

  const suggestedName = defaultName(
    format,
    format === "daily" ? (dailyTarget ?? undefined) : undefined,
    format === "daily" ? (durationDays ?? undefined) : undefined,
    invites[0]?.name,
    dailyScoring,
  );
  const challengeName = nameInput.trim() || suggestedName;

  const previewPot = useMemo(() => {
    if (stakeCents == null) return null;
    return potCents({
      id: "preview",
      name: challengeName,
      format,
      stakeCents,
      status: "live",
      participants: invites,
      endsAt: Date.now(),
    });
  }, [stakeCents, format, challengeName, invites]);

  const formAccent = previewAccent(format, dailyScoring);

  const canLock =
    stakeCents != null &&
    (format === "daily"
      ? dailyTarget != null && durationDays != null
      : raceValid);

  const setupSteps = useMemo(() => {
    if (format === "daily") {
      return [
        { label: "Scoring", done: true },
        { label: "Steps", done: dailyTarget != null },
        { label: "Length", done: durationDays != null },
        { label: "Stake", done: stakeCents != null },
      ];
    }
    return [
      { label: "Race", done: raceValid },
      { label: "Stake", done: stakeCents != null },
    ];
  }, [format, dailyTarget, durationDays, stakeCents, raceValid]);

  const heroValue = useMemo(() => {
    if (previewPot != null && previewPot > 0) return money(previewPot);
    if (format === "daily" && dailyTarget != null) return steps(dailyTarget);
    return racePlan.title;
  }, [previewPot, format, dailyTarget, racePlan.title]);

  const heroLabel = useMemo(() => {
    if (previewPot != null && previewPot > 0) return "pot on the line";
    if (format === "daily") return "steps per day";
    return "race window";
  }, [previewPot, format]);

  function lock() {
    if (!canLock || stakeCents == null) return;
    addChallenge({
      format,
      stakeCents,
      dailyScoring: format === "daily" ? dailyScoring : undefined,
      dailyTarget: format === "daily" ? (dailyTarget ?? 10_000) : undefined,
      durationDays: format === "daily" ? (durationDays ?? 30) : undefined,
      startsAt:
        format === "daily" && !startNow
          ? dailyStartMs
          : format === "race" && !racePlan.startNow
            ? racePlan.startsAt
            : undefined,
      startsNow: format === "race" ? racePlan.startNow : startNow,
      endsAt: format === "race" ? raceEndMs : undefined,
      participants: invites.length > 0 ? invites : undefined,
      name: challengeName,
    });
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/" as never);
  }

  function startLabel() {
    if (!canLock) {
      if (stakeCents == null) return "Enter stake";
      if (format === "daily" && dailyTarget == null) return "Set step target";
      if (format === "daily" && durationDays == null) return "Set duration";
      return "Finish setup";
    }
    if (stakeCents === 0) return "Launch challenge";
    return `Stake ${money(stakeCents)} & launch`;
  }

  const targetPresetOn = (n: number) => dailyTarget === n;
  const dayPresetOn = (n: number) => durationDays === n;
  const stakePresetOn = (n: number) => stakeCents === n;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        style={[
          styles.root,
          { paddingTop: Platform.OS === "ios" ? s.md : insets.top + s.xs },
        ]}
      >
        <ScreenBackdrop />

        <View style={styles.topRow}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            style={({ pressed }) => [
              styles.closeBtn,
              pressed && styles.closeBtnPressed,
            ]}
          >
            <Ionicons name="close" size={20} color={c.secondary} />
          </Pressable>
          <Text style={styles.topTitle}>New challenge</Text>
          <View style={styles.topSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + 96 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <CreatePreview
            nameInput={nameInput}
            onNameChange={setNameInput}
            suggestedName={suggestedName}
            format={format}
            dailyScoring={dailyScoring}
            dailyTarget={dailyTarget}
            durationDays={durationDays}
            stakeCents={stakeCents}
            inviteCount={invites.length}
            schedule={schedule}
            previewPot={previewPot}
            heroValue={heroValue}
            heroLabel={heroLabel}
            setupSteps={setupSteps}
            ready={canLock}
          />

          <CreateSection title="Challenge type" accent={formAccent}>
            <View style={styles.optionRow}>
              <OptionCard
                icon="footsteps"
                title={FORMAT_META.daily.label}
                subtitle="Same step goal every day"
                selected={format === "daily"}
                onPress={() => setFormat("daily")}
                compact
                tone={format === "daily" ? formAccent : undefined}
              />
              <OptionCard
                icon="flash"
                title={FORMAT_META.race.label}
                subtitle="Most steps when time runs out"
                selected={format === "race"}
                onPress={() => {
                  setFormat("race");
                  setRacePlanId(DEFAULT_RACE_PLAN);
                }}
                compact
                tone={format === "race" ? formAccent : undefined}
              />
            </View>
          </CreateSection>

          {format === "daily" ? (
            <CreateSection
              title="Scoring"
              hint={DAILY_SCORING_META[dailyScoring].desc}
              accent={formAccent}
            >
              <View style={styles.optionRow}>
                <OptionCard
                  icon="shield-checkmark"
                  title={DAILY_SCORING_META.survivor.label}
                  subtitle="Miss once and you're out"
                  selected={dailyScoring === "survivor"}
                  onPress={() => setDailyScoring("survivor")}
                  compact
                  tone={
                    dailyScoring === "survivor"
                      ? previewAccent("daily", "survivor")
                      : undefined
                  }
                />
                <OptionCard
                  icon="bar-chart"
                  title={DAILY_SCORING_META.cumulative.label}
                  subtitle="Most days hit wins"
                  selected={dailyScoring === "cumulative"}
                  onPress={() => setDailyScoring("cumulative")}
                  compact
                  tone={
                    dailyScoring === "cumulative"
                      ? previewAccent("daily", "cumulative")
                      : undefined
                  }
                />
              </View>
            </CreateSection>
          ) : null}

          {format === "daily" ? (
            <CreateSection title="Daily target" accent={formAccent}>
              <View style={styles.chipRow}>
                {STEP_PRESETS.map((n) => (
                  <Chip
                    key={n}
                    label={steps(n)}
                    on={targetPresetOn(n)}
                    onPress={() => setTargetInput(String(n))}
                    accent={formAccent}
                  />
                ))}
              </View>
              <View style={styles.inputWrap}>
                <TextInput
                  value={targetInput}
                  onChangeText={setTargetInput}
                  keyboardType="number-pad"
                  inputAccessoryViewID={CREATE_KEYBOARD_DONE_ID}
                  style={styles.input}
                  placeholder="Custom"
                  placeholderTextColor={c.muted}
                />
                <Text style={styles.inputSuffix}>steps</Text>
              </View>
              {targetInput && dailyTarget == null ? (
                <Text style={styles.inputError}>500–100,000 steps</Text>
              ) : null}

              <Text style={styles.innerLabel}>Length</Text>
              <View style={styles.chipRow}>
                {DAY_PRESETS.map((n) => (
                  <Chip
                    key={n}
                    label={`${n}d`}
                    on={dayPresetOn(n)}
                    onPress={() => setDaysInput(String(n))}
                    accent={formAccent}
                  />
                ))}
              </View>
              <View style={styles.inputWrap}>
                <TextInput
                  value={daysInput}
                  onChangeText={setDaysInput}
                  keyboardType="number-pad"
                  inputAccessoryViewID={CREATE_KEYBOARD_DONE_ID}
                  style={styles.input}
                  placeholder="Custom"
                  placeholderTextColor={c.muted}
                />
                <Text style={styles.inputSuffix}>days</Text>
              </View>
              {daysInput && durationDays == null ? (
                <Text style={styles.inputError}>1–90 days</Text>
              ) : null}

              <DailyStartEditor
                startMs={dailyStartMs}
                onStartMsChange={setDailyStartMs}
                durationDays={durationDays}
                accent={formAccent}
              />
            </CreateSection>
          ) : (
            <CreateSection
              title="Race window"
              hint="One tap sets the start and finish. Steps before the start don't count."
              accent={formAccent}
            >
              <RaceWindowEditor
                planId={racePlanId}
                onPlanChange={setRacePlanId}
                embedded
                accent={formAccent}
              />
            </CreateSection>
          )}

          <CreateSection title="Your stake" accent={formAccent}>
            <View style={styles.chipRow}>
              {STAKE_PRESETS.map((cents) => (
                <Chip
                  key={cents}
                  label={cents === 0 ? "Free" : money(cents)}
                  on={stakePresetOn(cents)}
                  onPress={() =>
                    setStakeInput(cents === 0 ? "0" : String(cents / 100))
                  }
                  accent={cents === 0 ? formAccent : STAKE_ACCENT}
                />
              ))}
            </View>
            <View style={styles.inputWrap}>
              <Text style={styles.inputPrefix}>$</Text>
              <TextInput
                value={stakeInput}
                onChangeText={setStakeInput}
                placeholder="0"
                placeholderTextColor={c.muted}
                keyboardType="decimal-pad"
                inputAccessoryViewID={CREATE_KEYBOARD_DONE_ID}
                style={[styles.input, styles.inputMoney]}
              />
            </View>
            <Text style={styles.fieldHint}>
              Everyone matches your stake. $0 means no money on the line.
            </Text>
            {stakeInput && stakeCents == null ? (
              <Text style={styles.inputError}>Up to $50,000</Text>
            ) : null}
          </CreateSection>

          <CreateSection title="Friends" optional accent={formAccent}>
            <SimpleFriendInvite
              invites={invites}
              stakeCents={stakeCents ?? 0}
              onChange={setInvites}
              accent={formAccent}
            />
          </CreateSection>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, s.md) },
          ]}
        >
          <Pressable
            onPress={lock}
            disabled={!canLock}
            style={({ pressed }) => [
              styles.lock,
              canLock && {
                backgroundColor: formAccent.color,
                borderColor: formAccent.border,
              },
              !canLock && styles.lockDisabled,
              pressed && canLock && styles.lockPressed,
            ]}
          >
            <Text style={[styles.lockText, !canLock && styles.lockTextDisabled]}>
              {startLabel()}
            </Text>
          </Pressable>
        </View>

        <KeyboardDoneAccessory />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: c.bg,
  },
  root: {
    flex: 1,
    backgroundColor: c.bg,
    paddingHorizontal: s.lg,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: s.md,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.borderSubtle,
  },
  closeBtnPressed: {
    opacity: 0.88,
  },
  topTitle: {
    ...t.caption,
    fontSize: 15,
    color: c.secondary,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  topSpacer: {
    width: 36,
  },
  scroll: {
    gap: s.lg,
  },
  optionRow: {
    flexDirection: "row",
    gap: 8,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: r.pill,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    backgroundColor: c.surface,
  },
  chipText: {
    ...t.caption,
    color: c.tertiary,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  innerLabel: {
    ...t.label,
    color: c.tertiary,
    marginTop: s.xs,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: c.borderSubtle,
    borderRadius: r.md,
    backgroundColor: c.surfaceElevated,
    paddingHorizontal: s.md,
    gap: s.sm,
  },
  inputPrefix: {
    ...t.body,
    color: c.secondary,
  },
  input: {
    flex: 1,
    ...t.body,
    color: c.text,
    paddingVertical: 12,
  },
  inputMoney: {
    fontVariant: ["tabular-nums"],
  },
  inputSuffix: {
    ...t.small,
    color: c.muted,
  },
  inputError: {
    ...t.small,
    color: c.danger,
  },
  fieldHint: {
    ...t.small,
    color: c.muted,
    lineHeight: 18,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: s.lg,
    paddingTop: s.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.borderSubtle,
    backgroundColor: "rgba(7, 7, 8, 0.94)",
  },
  lock: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.surfaceElevated,
    borderRadius: 14,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: c.borderSubtle,
  },
  lockDisabled: {
    opacity: 0.9,
  },
  lockPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
  lockText: {
    ...t.caption,
    color: c.bg,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  lockTextDisabled: {
    color: c.muted,
  },
});