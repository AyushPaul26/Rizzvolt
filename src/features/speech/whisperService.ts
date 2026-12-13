import { File } from "expo-file-system";
import { update, useAppStore } from "../../store/useAppStore";
import { getKey } from "../online/store";
import { request, ServiceError } from "../online/request";
export async function transcribe(uri: string) {
  const key = await getKey();
  if (!key) throw new ServiceError("Add your key in Online services.");
  const body = new FormData();
  body.append("model", "whisper-large-v3-turbo");
  body.append("file", new File(uri), "message.m4a");
  const data = await request(
    "https://api.groq.com/openai/v1/audio/transcriptions",
    (r) => r.json(),
    { method: "POST", headers: { Authorization: "Bearer " + key }, body },
  );
  const text = (data as { text?: unknown })?.text;
  if (typeof text !== "string" || !text.trim())
    throw new ServiceError("No speech recognized.");
  return text.trim().slice(0, 240);
}
export function command(input: string) {
  const text = input.replace(/[.!?]+$/, "").trim();
  const alarm = text.match(
    /^set (?:alarm|target) to (\d{1,3})\s*(?:%|percent)?$/i,
  );
  const plug = text.match(/^set plug[- ]in message to (.+)$/i);
  if (alarm && +alarm[1] >= 1 && +alarm[1] <= 100)
    update({ targetChargePercent: +alarm[1] });
  else if (/^mute voice$/i.test(text)) update({ voiceEnabled: false });
  else if (/^turn on voice$/i.test(text)) update({ voiceEnabled: true });
  else if (plug)
    update({
      phrases: { ...useAppStore.getState().phrases, onPlugIn: plug[1] },
    });
  else return false;
  return true;
}
