import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { c, t } from "@/lib/theme";

export default function NotFound() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>Not found</Text>
      <Link href="/">
        <Text style={styles.link}>Home</Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: c.bg,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  text: {
    ...t.hero,
    color: c.text,
  },
  link: {
    ...t.body,
    color: c.secondary,
  },
});