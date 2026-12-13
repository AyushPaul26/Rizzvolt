import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { useIsFocused } from "expo-router";
import { useReducedMotion } from "react-native-reanimated";
import { useAppearance } from "../../constants/theme";
import { useSlides } from "./slides";
export function useVisible() {
  const focus = useIsFocused();
  const [app, setApp] = useState(AppState.currentState);
  useEffect(() => {
    const sub = AppState.addEventListener("change", setApp);
    return () => sub.remove();
  }, []);
  return focus && app === "active";
}
export function useMotion() {
  const visible = useVisible(),
    reduced = useReducedMotion(),
    motion = useSlides((s) => s.display.motion);
  const enabled = useAppearance((s) => s.motion);
  return enabled && visible && !reduced && motion !== "Still";
}
