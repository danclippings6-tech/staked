import { useEffect, useRef } from "react";
import { Animated, type TextStyle } from "react-native";

export function AnimatedStat({
  value,
  style,
}: {
  value: string;
  style?: TextStyle | TextStyle[] | (TextStyle | false | undefined)[];
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current === value) return;
    prev.current = value;
    scale.setValue(1);
    Animated.sequence([
      Animated.spring(scale, {
        toValue: 1.06,
        friction: 4,
        tension: 180,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, [value, scale]);

  return (
    <Animated.Text style={[style, { transform: [{ scale }] }]}>
      {value}
    </Animated.Text>
  );
}