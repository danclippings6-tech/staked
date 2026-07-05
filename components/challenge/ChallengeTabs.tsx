import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { UnreadDot } from "@/components/ui/UnreadDot";
import { c, r, s, t } from "@/lib/theme";

export function ChallengeTabs({
  tab,
  onTab,
  initialTab = 0,
  labels = ["People", "Chat"],
  chatUnread = false,
  chatMinHeight = 300,
  children,
}: {
  tab: 0 | 1;
  onTab: (t: 0 | 1) => void;
  initialTab?: 0 | 1;
  labels?: [string, string];
  chatUnread?: boolean;
  /** People sizes to its roster; chat keeps a floor for the composer. */
  chatMinHeight?: number;
  children: [ReactNode, ReactNode];
}) {
  const scrollRef = useRef<ScrollView>(null);
  const width = Dimensions.get("window").width - s.lg * 2;
  const [pageHeights, setPageHeights] = useState<[number, number]>([0, chatMinHeight]);

  function setPageHeight(index: 0 | 1, height: number) {
    setPageHeights((prev) => {
      if (prev[index] === height) return prev;
      const next: [number, number] = [...prev] as [number, number];
      next[index] = height;
      return next;
    });
  }

  const pagerHeight =
    tab === 0
      ? pageHeights[0] || undefined
      : Math.max(pageHeights[1], chatMinHeight);

  function go(next: 0 | 1, animated = true) {
    onTab(next);
    scrollRef.current?.scrollTo({ x: next * width, animated });
  }

  useEffect(() => {
    if (initialTab === 1) {
      const t = setTimeout(() => go(1, false), 0);
      return () => clearTimeout(t);
    }
  }, [initialTab, width]);

  function onScrollEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const x = e.nativeEvent.contentOffset.x;
    const next = x > width * 0.5 ? 1 : 0;
    onTab(next as 0 | 1);
  }

  return (
    <View style={styles.card}>
      <View style={styles.tabInset}>
        <View style={styles.seg}>
          <Pressable
            style={[styles.segBtn, tab === 0 && styles.segOn]}
            onPress={() => go(0)}
          >
            <Text style={[styles.segText, tab === 0 && styles.segTextOn]}>
              {labels[0]}
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segBtn, tab === 1 && styles.segOn]}
            onPress={() => go(1)}
          >
            <View style={styles.segLabel}>
              <Text style={[styles.segText, tab === 1 && styles.segTextOn]}>
                {labels[1]}
              </Text>
              {chatUnread ? <UnreadDot size={6} /> : null}
            </View>
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        style={pagerHeight ? { height: pagerHeight } : styles.pager}
        contentContainerStyle={styles.pagerContent}
        nestedScrollEnabled
        directionalLockEnabled
      >
        <View
          style={[styles.page, { width }]}
          onLayout={(e) => setPageHeight(0, e.nativeEvent.layout.height)}
        >
          {children[0]}
        </View>
        <View
          style={[styles.page, { width, minHeight: chatMinHeight }]}
          onLayout={(e) => setPageHeight(1, e.nativeEvent.layout.height)}
        >
          {children[1]}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    overflow: "hidden",
  },
  tabInset: {
    paddingHorizontal: s.md,
    paddingTop: s.md,
    paddingBottom: s.sm,
  },
  page: {
    paddingHorizontal: s.md,
    paddingBottom: s.md,
  },
  seg: {
    flexDirection: "row",
    backgroundColor: c.surfaceMuted,
    borderRadius: r.pill,
    padding: 4,
    borderWidth: 1,
    borderColor: c.borderSubtle,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: r.pill,
    alignItems: "center",
  },
  segOn: {
    backgroundColor: c.surfaceElevated,
  },
  segText: {
    ...t.caption,
    color: c.tertiary,
    fontWeight: "600",
  },
  segTextOn: {
    color: c.text,
  },
  segLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  pager: {},
  pagerContent: {
    alignItems: "flex-start",
  },
});