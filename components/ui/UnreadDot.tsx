import { StyleSheet, View } from "react-native";
import { c } from "@/lib/theme";

export function UnreadDot({ size = 8 }: { size?: number }) {
  return (
    <View
      style={[
        styles.dot,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  dot: {
    backgroundColor: c.unread,
  },
});