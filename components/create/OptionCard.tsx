import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import {
  CREATE_ACCENTS,
  type CreateAccent,
  type CreateAccentKey,
} from "@/lib/createAccents";
import { c, r, s, t } from "@/lib/theme";

export function OptionCard({
  icon,
  title,
  subtitle,
  selected,
  onPress,
  compact = false,
  accent = "survivor",
  tone,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
  accent?: CreateAccentKey;
  /** Overrides `accent` key when set — use the screen's challenge accent. */
  tone?: CreateAccent;
}) {
  const colors = tone ?? CREATE_ACCENTS[accent];

  return (
    <Pressable
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        selected && { borderColor: colors.border, backgroundColor: colors.dim },
        pressed && styles.cardPressed,
      ]}
    >
      {selected ? (
        <View style={[styles.accent, { backgroundColor: colors.color }]} />
      ) : null}
      <View
        style={[
          styles.iconWrap,
          selected && {
            backgroundColor: colors.glow,
            borderColor: colors.border,
            borderWidth: 1,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={compact ? 20 : 22}
          color={selected ? colors.color : c.tertiary}
        />
      </View>
      <Text style={[styles.title, selected && { color: c.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: "flex-start",
    gap: 6,
    padding: s.md,
    borderRadius: r.lg,
    borderWidth: 1,
    borderColor: c.borderSubtle,
    backgroundColor: c.surface,
    minHeight: 108,
    overflow: "hidden",
  },
  cardCompact: {
    minHeight: 100,
    paddingVertical: 14,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.992 }],
  },
  accent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.surfaceMuted,
  },
  title: {
    ...t.caption,
    color: c.secondary,
    fontWeight: "700",
  },
  subtitle: {
    ...t.small,
    color: c.muted,
    lineHeight: 17,
  },
});