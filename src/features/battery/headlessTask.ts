import { AppRegistry, AppState, Platform } from "react-native";
import notifee, {
  AndroidImportance,
  AndroidForegroundServiceType,
} from "@notifee/react-native";
import { create } from "zustand";
import { Guard, Sample } from "../../native/oemPermissions";
import { useAppStore, update, disk } from "../../store/useAppStore";
import {
  db,
  startChargingSession,
  endChargingSession,
} from "../../database/db";
import { transition, initial } from "./batteryUtils";
import { eventLog, speech, stopVoice, speakAlert } from "../speech/ttsService";
export const live = create<{ sample?: Sample; open: boolean; error?: string }>(
  () => ({ open: false }),
);
function syncDisplay() {
  const state = useAppStore.getState();
  Guard.displayEnabled(
    state.configured && state.isServiceEnabled && state.showOverlayOnLockScreen,
  );
}
useAppStore.subscribe(syncDisplay);
syncDisplay();
async function read() {
  const b = await Guard.sample();
  if (b.level < 0 || b.level > 100) return;
  live.setState({ sample: b, error: undefined });
  const s = useAppStore.getState();
  if (!s.configured || !s.isServiceEnabled) return;
  const { event, next } = transition(
    JSON.parse(disk.getString("cycle") ?? JSON.stringify(initial)),
    b.plug,
    b.level,
    b.temp,
    s.targetChargePercent,
    s.lowPercent,
    s.highTemp,
    b.charging,
  );
  const start = disk.getNumber("sessionStart");
  if (b.plug && !start) disk.set("sessionStart", Date.now());
  if (start || b.plug)
    disk.set(
      "elapsed",
      Math.max(0, Math.floor((Date.now() - (start ?? Date.now())) / 60000)) +
        " minutes",
    );
  if (!b.plug) disk.remove("sessionStart");
  if (b.temp != null) disk.set("lastTemp", b.temp);
  else disk.remove("lastTemp");
  if (b.plug) {
    startChargingSession(b.level, b.temp);
    if (b.temp !== null)
      db.runSync(
        "UPDATE charging_sessions SET peak_temp=max(coalesce(peak_temp,?),?) WHERE is_completed=0",
        b.temp,
        b.temp,
      );
  } else endChargingSession(b.level);
  disk.set("cycle", JSON.stringify(next));
  if (event) {
    eventLog(event);
    if (event === "onPlugIn" && s.showOverlayOnLockScreen) {
      if (AppState.currentState === "active") live.setState({ open: true });
      else if (b.overlay) Guard.launch();
    }
    return { playback: speakAlert(event, b.level, false, b.temp) };
  }
}
let pending = Promise.resolve();
export function refresh() {
  // Serialize sampling but let a disconnect supersede pending audio immediately.
  const sample = pending.then(read).catch(() => {
    live.setState({
      error: "Battery monitoring failed. Try restarting Guard.",
    });
  });
  pending = sample.then(() => undefined);
  return sample.then((value) => value?.playback).then(() => undefined);
}
AppRegistry.registerHeadlessTask("ChargingEventTask", () => refresh);
let finish: (() => void) | undefined;
notifee.registerForegroundService(
  () =>
    new Promise<void>((resolve) => {
      finish = resolve;
      Guard.watch(true);
      void refresh();
    }),
);
notifee.onBackgroundEvent(async () => {});
export async function enable(on: boolean) {
  if (!on) {
    update({ isServiceEnabled: false, configured: true });
    Guard.watch(false);
    stopVoice();
    disk.remove("sessionStart");
    finish?.();
    disk.remove("cycle");
    endChargingSession(live.getState().sample?.level ?? 0);
    await notifee.stopForegroundService();
    return;
  }
  try {
    if ((await notifee.requestPermission()).authorizationStatus < 1)
      throw Error();
    const channelId = await notifee.createChannel({
      id: "guard",
      name: "Charging Guard",
      importance: AndroidImportance.LOW,
    });
    update({ configured: true, isServiceEnabled: true });
    await notifee.displayNotification({
      id: "guard",
      title: "Rizzvolt Charging Guard active",
      android: {
        channelId,
        asForegroundService: true,
        foregroundServiceTypes:
          Number(Platform.Version) >= 34
            ? [AndroidForegroundServiceType.FOREGROUND_SERVICE_TYPE_SPECIAL_USE]
            : undefined,
        smallIcon: "bolt",
        ongoing: true,
        pressAction: { id: "default" },
      },
    });
    Guard.watch(true);
    if (useAppStore.getState().voiceEnabled)
      void speech.inspect().catch(() => undefined);
    void refresh();
  } catch {
    update({ configured: true, isServiceEnabled: false });
    live.setState({ error: "Allow notifications and start Guard again." });
  }
}
