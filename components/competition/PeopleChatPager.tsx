import { useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { ChallengeTabs } from "@/components/challenge/ChallengeTabs";

export function PeopleChatPager({
  people,
  chat,
  onChatView,
  initialTab = 0,
  chatUnread = false,
}: {
  people: ReactNode;
  chat: ReactNode;
  onChatView?: () => void;
  initialTab?: 0 | 1;
  chatUnread?: boolean;
}) {
  const [tab, setTab] = useState<0 | 1>(initialTab);

  function handleTab(next: 0 | 1) {
    setTab(next);
    if (next === 1) onChatView?.();
  }

  return (
    <View style={styles.wrap}>
      <ChallengeTabs
        tab={tab}
        onTab={handleTab}
        initialTab={initialTab}
        labels={["Roster", "Chat"]}
        chatUnread={chatUnread && tab !== 1}
      >
        {people}
        {chat}
      </ChallengeTabs>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
  },
});