import { useEffect, useMemo, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { CreateAccent } from "@/lib/createAccents";
import { c, r } from "@/lib/theme";

interface ProgressBarProps {
  progress: number;
  projected?: number;
  success?: boolean;
  onPace?: boolean;
  closing?: boolean;
  accent?: CreateAccent;
}

export function ProgressBar({
  progress,
  projected,
  success,
  onPace,
  closing,
  accent,
}: ProgressBarProps) {
  const width = useRef(new Animated.Value(progress)).current;
  const pct = Math.min(1, Math.max(0, progress));
  const projWidth =
    projected != null ? Math.min(1, Math.max(0, projected)) : null;
  const onTrack = projected != null && projected >= 1;
  const showProj =
    projWidth != null &&
    !success &&
    !closing &&
    (onTrack || projWidth > pct + 0.006);

  const fillColors = useMemo(() => {
    if (accent && (success || closing || onPace)) {
      return [accent.glow, accent.color] as const;
    }
    if (success || closing) {
      return ["#6EE7A0", c.success] as const;
    }
    if (onPace) {
      return ["#7DD3FC", c.pace] as const;
    }
    return ["#E4E4E7", "#A1A1AA"] as const;
  }, [accent, success, closing, onPace]);

  useEffect(() => {
    Animated.spring(width, {
      toValue: pct,
      friction: 8,
      tension: 60,
      useNativeDriver: false,
    }).start();
  }, [pct, width]);

  const fillWidth = width.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.track}>
      {showProj ? (
        <View
          style={[
            styles.projected,
            onTrack ? styles.projectedOnTrack : styles.projectedBehind,
            accent && onTrack && { backgroundColor: accent.dim },
            { width: `${projWidth * 100}%` },
          ]}
        />
      ) : null}
      {showProj ? (
        <View
          style={[
            styles.projectedCap,
            onTrack ? styles.projectedCapOnTrack : styles.projectedCapBehind,
            accent && onTrack && { backgroundColor: accent.color },
            { left: `${projWidth * 100}%` },
          ]}
        />
      ) : null}
      <Animated.View style={[styles.fillWrap, { width: fillWidth }]}>
        <LinearGradient
          colors={fillColors}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    height: 16,
    backgroundColor: c.progressTrack,
    borderRadius: r.pill,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.04)",
  },
  projected: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: r.pill,
  },
  projectedBehind: {
    backgroundColor: "rgba(248, 113, 113, 0.22)",
  },
  projectedOnTrack: {
    backgroundColor: "rgba(74, 222, 128, 0.16)",
  },
  projectedCap: {
    position: "absolute",
    top: 2,
    bottom: 2,
    width: 2,
    marginLeft: -1,
    borderRadius: 1,
  },
  projectedCapBehind: {
    backgroundColor: "rgba(248, 113, 113, 0.65)",
  },
  projectedCapOnTrack: {
    backgroundColor: "rgba(74, 222, 128, 0.75)",
  },
  fillWrap: {
    height: "100%",
    borderRadius: r.pill,
    overflow: "hidden",
  },
});