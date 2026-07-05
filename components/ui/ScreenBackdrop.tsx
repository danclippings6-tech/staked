import { StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { c } from "@/lib/theme";

export function ScreenBackdrop() {
  return (
    <LinearGradient
      colors={["#101014", "#0A0A0C", c.bg]}
      locations={[0, 0.38, 1]}
      style={StyleSheet.absoluteFill}
    />
  );
}