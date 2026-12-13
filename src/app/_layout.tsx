import {
  Stack,
  router,
  useRootNavigationState,
  usePathname,
} from "expo-router";
import { useEffect, useRef } from "react";
import { StatusBar } from "expo-status-bar";
import { useReducedMotion } from "react-native-reanimated";
import { live } from "../features/battery/headlessTask";
import { useBatteryMonitor } from "../features/battery/useBatteryMonitor";
import { usePalette, useAppearance } from "../constants/theme";
import { disk, useAppStore } from "../store/useAppStore";
export default function Root() {
  useBatteryMonitor();
  const open = live((x) => x.open),
    nav = useRootNavigationState(),
    path = usePathname(),
    intro = useRef(false);
  const p = usePalette(),
    motion = useAppearance((x) => x.motion),
    reduced = useReducedMotion();
  useEffect(() => {
    if (!nav?.key) return;
    if (open) {
      live.setState({ open: false });
      router.navigate("/charging-overlay?auto=foreground");
      return;
    }
    if (!intro.current && path === "/") {
      intro.current = true;
      if (
        !useAppStore.getState().configured &&
        !disk.getBoolean("archtin.welcome")
      )
        router.push("/onboarding");
    }
  }, [open, nav?.key, path]);
  return (
    <>
      <StatusBar style={p.dark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: motion && !reduced ? "default" : "none",
          contentStyle: { backgroundColor: p.bg },
        }}
      >
        <Stack.Screen name="charging-overlay" options={{ animation: "none" }} />
      </Stack>
    </>
  );
}
