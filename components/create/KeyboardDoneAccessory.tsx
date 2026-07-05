import {
  InputAccessoryView,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { c, t } from "@/lib/theme";

export const KEYBOARD_DONE_ACCESSORY_ID = "keyboard-done";

/** @deprecated Use KEYBOARD_DONE_ACCESSORY_ID */
export const CREATE_KEYBOARD_DONE_ID = KEYBOARD_DONE_ACCESSORY_ID;

export function KeyboardDoneAccessory({
  nativeID = KEYBOARD_DONE_ACCESSORY_ID,
}: {
  nativeID?: string;
} = {}) {
  if (Platform.OS !== "ios") return null;

  return (
    <InputAccessoryView nativeID={nativeID}>
      <View style={styles.bar}>
        <Pressable onPress={Keyboard.dismiss} hitSlop={8} style={styles.doneBtn}>
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
    backgroundColor: c.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  doneBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  doneText: {
    ...t.caption,
    color: c.text,
    fontSize: 16,
    fontWeight: "600",
  },
});