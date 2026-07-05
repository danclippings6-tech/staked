import { useEffect, useRef, type ReactNode } from "react";
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import type { Challenge } from "@/lib/challenges";
import { c, s, t } from "@/lib/theme";

export function HomeChallengePager({
  challenges,
  activeId,
  onActive,
  children,
}: {
  challenges: Challenge[];
  activeId: string;
  onActive: (id: string) => void;
  children: (challenge: Challenge) => ReactNode;
}) {
  const scrollRef = useRef<ScrollView>(null);
  const width = Dimensions.get("window").width - s.lg * 2;
  const index = Math.max(0, challenges.findIndex((ch) => ch.id === activeId));

  useEffect(() => {
    scrollRef.current?.scrollTo({ x: index * width, animated: false });
  }, [index, width]);

  function onScrollEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const x = e.nativeEvent.contentOffset.x;
    const next = Math.min(
      challenges.length - 1,
      Math.max(0, Math.round(x / width)),
    );
    const ch = challenges[next];
    if (ch && ch.id !== activeId) {
      void Haptics.selectionAsync();
      onActive(ch.id);
    }
  }

  if (challenges.length <= 1) {
    const ch = challenges[0];
    return ch ? <View style={styles.single}>{children(ch)}</View> : null;
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.dotsRow}>
        <View style={styles.dots}>
          {challenges.map((ch) => (
            <View
              key={ch.id}
              style={[styles.dot, ch.id === activeId && styles.dotOn]}
            />
          ))}
        </View>
        <Text style={styles.swipeHint}>Swipe between challenges</Text>
      </View>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        nestedScrollEnabled
        directionalLockEnabled
        style={styles.pager}
      >
        {challenges.map((ch) => (
          <View key={ch.id} style={{ width }}>
            {children(ch)}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    width: "100%",
  },
  single: {
    flex: 1,
    width: "100%",
  },
  pager: {
    flex: 1,
    width: "100%",
  },
  dotsRow: {
    alignItems: "center",
    gap: 4,
    paddingBottom: s.sm,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  swipeHint: {
    ...t.label,
    fontSize: 10,
    color: c.muted,
    letterSpacing: 0.3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: c.border,
  },
  dotOn: {
    backgroundColor: c.secondary,
  },
});