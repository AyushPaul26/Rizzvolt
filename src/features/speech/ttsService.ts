import { NativeModules } from "react-native";
import { create } from "zustand";
import { disk, update, useAppStore, Phrase } from "../../store/useAppStore";
import { isQuiet, renderPhrase } from "./quiet";
export type EngineInfo = {
  engine: string | null;
  defaultLanguage: string | null;
  volume: number;
  max: number;
  output: string;
  muted: string | null;
  voices: { id: string; language: string }[];
};
export const speech = NativeModules.RizzvoltSpeech as {
  inspect(): Promise<EngineInfo>;
  speak(
    text: string,
    voice: string,
    language: string,
    rate: number,
    pitch: number,
  ): Promise<boolean>;
  stop(): void;
  settings(tts: boolean): Promise<boolean>;
};
type Log = {
  attempt?: string;
  success?: string;
  error?: string;
  status?: string;
  event?: string;
};
export const useSpeechLog = create<Log>(() =>
  JSON.parse(disk.getString("voiceLog") ?? "{}"),
);
useSpeechLog.subscribe((v) => disk.set("voiceLog", JSON.stringify(v)));
const log = useSpeechLog.setState;
export function eventLog(event: string) {
  log({ event: event + " · " + new Date().toLocaleString() });
}
export function formatMessage(
  phrase: string,
  level: number,
  temp?: number | null,
) {
  const s = useAppStore.getState(),
    now = new Date();
  return renderPhrase(phrase, {
    level,
    target: s.targetChargePercent,
    name: s.nickname.trim() || "friend",
    time: now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    temperature: temp == null ? "unavailable" : temp + " degrees Celsius",
    duration: disk.getString("elapsed") ?? "unavailable",
  });
}
export function quietNow() {
  const { quietHours: q, weekdays } = useAppStore.getState(),
    now = new Date();
  return (
    q.enabled &&
    isQuiet(now.getHours(), q.startHour, q.endHour, now.getDay(), weekdays)
  );
}
let serial = 0;
export function stopVoice() {
  serial++;
  speech.stop();
  log({ status: "Stopped" });
}
export async function speakAlert(
  type: Phrase,
  level: number,
  forcePreview = false,
  temp?: number | null,
  override?: string,
) {
  const s = useAppStore.getState();
  if (
    !forcePreview &&
    (!s.voiceEnabled || s.disabledAlerts.includes(type) || quietNow())
  ) {
    log({ status: quietNow() ? "Quiet hours" : "Alert disabled" });
    return false;
  }
  const id = ++serial;
  const label = (forcePreview ? "Preview · " : "") + type;
  const text = formatMessage(
    override ?? s.phrases[type],
    level,
    temp ?? disk.getNumber("lastTemp"),
  );
  log({
    attempt: label + " · " + new Date().toLocaleString(),
    status: "Waiting for speech…",
  });
  for (let n = 0; n < 2; n++) {
    try {
      if (!text) throw Error("Enter a message first.");
      await speech.speak(
        text,
        s.selectedVoiceId ?? "",
        s.language,
        s.speechRate,
        s.speechPitch,
      );
      if (id !== serial) return false;
      if (!forcePreview) update({ lastAnnouncedState: type });
      log({
        success: label + " · " + new Date().toLocaleString(),
        status: "Playback completed",
      });
      return true;
    } catch (e) {
      if (id !== serial) return false;
      const reason = e instanceof Error ? e.message : "Speech failed";
      if (n === 0 && /engine unavailable|request rejected/.test(reason))
        continue;
      log({
        status: reason,
        error: reason + " · " + new Date().toLocaleString(),
      });
      return false;
    }
  }
  return false;
}
