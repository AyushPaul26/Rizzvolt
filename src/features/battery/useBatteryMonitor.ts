import { useEffect } from "react";
import { AppState } from "react-native";
import * as Battery from "expo-battery";
import { enable, refresh } from "./headlessTask";
import { useAppStore } from "../../store/useAppStore";
export function useBatteryMonitor() {
  useEffect(() => {
    const s = useAppStore.getState();
    if (s.configured && s.isServiceEnabled) void enable(true);
    else void refresh();
    const subs = [
      Battery.addBatteryStateListener(refresh),
      Battery.addBatteryLevelListener(refresh),
      AppState.addEventListener("change", (state) => {
        if (state === "active") void refresh();
      }),
    ];
    return () => subs.forEach((x) => x.remove());
  }, []);
}
