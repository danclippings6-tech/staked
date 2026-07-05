import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { CreateAccent } from "@/lib/createAccents";
import { c, s, t } from "@/lib/theme";

export function CreateSection({
  title,
  hint,
  optional = false,
  accent,
  children,
}: {
  title: string;
  hint?: string;
  optional?: boolean;
  accent?: CreateAccent;
  children: ReactNode;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text style={[styles.title, accent && { color: accent.color }]}>
          {title}
        </Text>
        {optional ? <Text style={styles.optional}>Optional</Text> : null}
      </View>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: s.sm,
    paddingTop: s.xs,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: s.sm,
  },
  title: {
    ...t.label,
    color: c.tertiary,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  optional: {
    ...t.label,
    color: c.muted,
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: "none",
  },
  hint: {
    ...t.small,
    color: c.muted,
    lineHeight: 18,
    marginTop: -2,
  },
  body: {
    gap: s.sm,
  },
});