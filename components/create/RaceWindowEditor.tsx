import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import {
  buildRacePlans,
  DEFAULT_RACE_PLAN,
  type RacePlanId,
} from "@/lib/racePlans";
import { CREATE_ACCENTS, type CreateAccent } from "@/lib/createAccents";
import { c, r, s, t } from "@/lib/theme";

export { DEFAULT_RACE_PLAN };

export function RaceWindowEditor({
  planId,
  onPlanChange,
  embedded = false,
  accent = CREATE_ACCENTS.race,
}: {
  planId: RacePlanId;
  onPlanChange: (id: RacePlanId) => void;
  embedded?: boolean;
  accent?: CreateAccent;
}) {
  const plans = useMemo(() => buildRacePlans(), []);

  return (
    <View style={[styles.wrap, embedded && styles.wrapEmbedded]}>
      {embedded ? null : (
        <>
          <Text style={styles.sectionLabel}>Pick a race window</Text>
          <Text style={styles.hint}>
            One tap sets the start and finish. Steps before the start don't count.
          </Text>
        </>
      )}

      <View style={styles.list}>
        {plans.map((plan) => {
          const selected = plan.id === planId;
          return (
            <Pressable
              key={plan.id}
              onPress={() => {
                void Haptics.selectionAsync();
                onPlanChange(plan.id);
              }}
              style={[
                styles.plan,
                selected && {
                  borderColor: accent.border,
                  backgroundColor: accent.dim,
                },
              ]}
            >
              {selected ? (
                <View style={[styles.planAccent, { backgroundColor: accent.color }]} />
              ) : null}
              <Text
                style={[
                  styles.planTitle,
                  selected && { color: accent.color },
                ]}
              >
                {plan.title}
              </Text>
              <Text style={styles.planDetail}>{plan.detail}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function raceWindowValid(planId: RacePlanId, now = Date.now()): boolean {
  const plan = buildRacePlans(now).find((p) => p.id === planId);
  if (!plan) return false;
  if (!plan.startNow && plan.startsAt <= now) return false;
  return plan.durationHours >= 1;
}

const styles = StyleSheet.create({
  wrap: {
    gap: s.sm,
    marginTop: s.xs,
  },
  wrapEmbedded: {
    marginTop: 0,
  },
  sectionLabel: {
    ...t.caption,
    color: c.secondary,
    fontWeight: "600",
  },
  hint: {
    ...t.small,
    color: c.tertiary,
    lineHeight: 18,
    marginBottom: 4,
  },
  list: {
    gap: 10,
  },
  plan: {
    borderWidth: 1,
    borderColor: c.borderSubtle,
    borderRadius: r.lg,
    backgroundColor: c.surface,
    padding: s.lg,
    gap: 6,
    overflow: "hidden",
  },
  planAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  planTitle: {
    ...t.body,
    color: c.secondary,
    fontSize: 16,
    fontWeight: "600",
  },
  planDetail: {
    ...t.small,
    color: c.tertiary,
    lineHeight: 18,
  },
});