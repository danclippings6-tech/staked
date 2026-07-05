import { Image, StyleSheet, Text, View } from "react-native";
import { memberInitial } from "@/lib/user";
import { c, t } from "@/lib/theme";

export function Avatar({
  name,
  color,
  uri,
  size = 40,
  hit,
}: {
  name: string;
  color: string;
  uri?: string | null;
  size?: number;
  hit?: boolean;
}) {
  const r = size / 2;
  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: r,
          backgroundColor: hit ? c.success : color,
        },
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size, borderRadius: r }}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: size * 0.38 }]}>
          {memberInitial(name)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  initials: {
    ...t.caption,
    color: c.bg,
    fontWeight: "700",
  },
});