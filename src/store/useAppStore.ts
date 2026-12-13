import { create } from "zustand";
import { createMMKV } from "react-native-mmkv";
export const disk = createMMKV();
export const defaults = {
  isServiceEnabled: true,
  showOverlayOnLockScreen: true,
  activeThemeId: "w0",
  customWallpaperUri: null as string | null,
  voiceEnabled: true,
  selectedVoiceId: null as string | null,
  speechRate: 1,
  speechPitch: 1,
  language: "",
  nickname: "",
  lowPercent: 20,
  highTemp: 45,
  disabledAlerts: [] as string[],
  weekdays: [0, 1, 2, 3, 4, 5, 6],
  phrases: {
    onLow: "Battery is low at {level} percent.",
    onInterrupted: "Power is connected but charging has stopped.",
    onPlugIn: "Connected at {level} percent.",
    onUnplug: "Disconnected at {level} percent.",
    onTargetReached: "Charge target of {target} percent reached.",
    onFullCharge: "Battery is full.",
    onHighTemp: "Battery temperature is high.",
  },
  targetChargePercent: 85,
  quietHours: { enabled: false, startHour: 23, endHour: 7 },
  lastAnnouncedState: "",
  configured: false,
};
export type Phrase = keyof typeof defaults.phrases;
function restore(): typeof defaults {
  try {
    const saved = JSON.parse(disk.getString("settings") ?? "{}");
    return {
      ...defaults,
      ...saved,
      phrases: { ...defaults.phrases, ...saved.phrases },
      quietHours: { ...defaults.quietHours, ...saved.quietHours },
    };
  } catch {
    return defaults;
  }
}
export const useAppStore = create<typeof defaults>(restore);
// Move the previous default to the new floral cover once. Keep custom choices.
if (!disk.getBoolean("galleryV1")) {
  const previous = useAppStore.getState();
  if (previous.activeThemeId === "neon" && !previous.customWallpaperUri) {
    useAppStore.setState({ activeThemeId: "w0" });
    disk.set("settings", JSON.stringify(useAppStore.getState()));
  }
  disk.set("galleryV1", true);
}
useAppStore.subscribe((s) => disk.set("settings", JSON.stringify(s)));
export const update = useAppStore.setState;
