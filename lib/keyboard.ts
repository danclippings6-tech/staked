import { Platform } from "react-native";

/** Top chrome + safe area — tune so embedded chat composer clears the keyboard. */
export function keyboardAvoidOffset(topInset: number, extra = 56): number {
  return topInset + extra;
}

export function keyboardShowEvent(): "keyboardWillShow" | "keyboardDidShow" {
  return Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
}

export function keyboardHideEvent(): "keyboardWillHide" | "keyboardDidHide" {
  return Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
}