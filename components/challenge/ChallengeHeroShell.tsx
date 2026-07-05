import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { CreateAccent } from "@/lib/createAccents";
import { c, r, s } from "@/lib/theme";

export function ChallengeHeroShell({
  accent,
  ready = false,
  banner,
  children,
}: {
  accent: CreateAccent;
  ready?: boolean;
  banner: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={[styles.shell, ready && { borderColor: accent.border }]}>
      <LinearGradient
        colors={accent.gradient}
        locations={[0, 0.45, 1]}
        style={styles.card}
      >
        {ready ? (
          <View style={[styles.readyAccent, { backgroundColor: accent.color }]} />
        ) : null}
        <View style={[styles.banner, { backgroundColor: accent.glow }]}>
          {banner}
        </View>
        <View style={styles.body}>{children}</View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    width: "100%",
    borderRadius: r.xl,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    overflow: "hidden",
  },
  card: {
    overflow: "hidden",
  },
  readyAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    zIndex: 2,
  },
  banner: {
    paddingHorizontal: s.lg,
    paddingTop: s.md,
    paddingBottom: s.md,
    borderBottomWidth: 1,
    borderBottomColor: c.borderSubtle,
    gap: 8,
  },
  body: {
    paddingHorizontal: s.lg,
    paddingTop: s.md,
    paddingBottom: s.lg,
    gap: 12,
    alignItems: "center",
  },
});