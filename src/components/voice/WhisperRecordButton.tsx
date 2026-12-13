import { File } from "expo-file-system";
import { Text, Alert, AppState, View } from "react-native";
import { useState, useRef, useEffect } from "react";
import {
  RecordingPresets,
  useAudioRecorder,
  requestRecordingPermissionsAsync,
} from "expo-audio";
import { transcribe } from "../../features/speech/whisperService";
import { useOnline } from "../../features/online/store";
import { describeError } from "../../features/online/request";
import { Button } from "../ui";
import { usePalette } from "../../constants/theme";

let owner: symbol | undefined;
function discard(uri: string | null) {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    Alert.alert(
      "Could not clear the recording",
      "Clear Rizzvolt’s cache in Android settings.",
    );
  }
}
export function Mic({ accept }: { accept: (text: string) => void }) {
  const enabled = useOnline((s) => s.dictation);
  return enabled ? <Recorder accept={accept} /> : null;
}
function Recorder({ accept }: { accept: (text: string) => void }) {
  const theme = usePalette();
  const recorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    sampleRate: 16000,
    numberOfChannels: 1,
  });
  const [phase, set] = useState<"idle" | "preparing" | "recording" | "sending">(
    "idle",
  );
  const id = useRef(Symbol()),
    recording = useRef(false),
    alive = useRef(true),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    alive.current = true;
    const token = id.current;
    function cancel() {
      if (owner !== token) return;
      owner = undefined;
      if (timer.current) clearTimeout(timer.current);
      if (recording.current) {
        recording.current = false;
        const uri = recorder.uri;
        void recorder
          .stop()
          .catch(() => {})
          .finally(() => discard(uri));
      }
      if (alive.current) set("idle");
    }
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active" && recording.current) cancel();
    });
    return () => {
      alive.current = false;
      sub.remove();
      cancel();
    };
  }, [recorder]);
  async function stop(send: boolean) {
    if (!recording.current) return;
    recording.current = false;
    if (timer.current) clearTimeout(timer.current);
    const uri = recorder.uri;
    try {
      await recorder.stop();
      if (!send || !alive.current || !uri) return;
      set("sending");
      const text = await transcribe(uri);
      if (alive.current) accept(text);
    } catch (e) {
      if (alive.current)
        Alert.alert(
          "Could not transcribe",
          describeError(e) + " You can type instead.",
        );
    } finally {
      discard(uri);
      if (owner === id.current) owner = undefined;
      if (alive.current) set("idle");
    }
  }
  async function start() {
    if (owner) {
      Alert.alert("Finish your other recording first.");
      return;
    }
    owner = id.current;
    set("preparing");
    try {
      if (!(await requestRecordingPermissionsAsync()).granted) throw Error();
      if (!alive.current) return;
      await recorder.prepareToRecordAsync();
      if (!alive.current || AppState.currentState !== "active") {
        await recorder.stop();
        discard(recorder.uri);
        throw Error();
      }
      recorder.record({ forDuration: 21 });
      recording.current = true;
      set("recording");
      timer.current = setTimeout(() => void stop(false), 20000);
    } catch {
      if (alive.current)
        Alert.alert(
          "Could not record",
          "Check microphone permission. You can also type.",
        );
    } finally {
      if (!recording.current) {
        if (owner === id.current) owner = undefined;
        if (alive.current) set("idle");
      }
    }
  }
  return (
    <View style={{ gap: 8 }}>
      {phase === "idle" ? (
        <Button label="Record with Groq" on={start} />
      ) : phase === "recording" ? (
        <>
          <Text style={{ color: theme.muted }}>
            Recording · Send to Groq before 20 seconds or the clip is discarded.
          </Text>
          <Button primary label="Stop and send to Groq" on={() => stop(true)} />
          <Button label="Discard" on={() => stop(false)} />
        </>
      ) : (
        <Text style={{ color: theme.muted }}>
          {phase === "sending" ? "Transcribing…" : "Starting microphone…"}
        </Text>
      )}
    </View>
  );
}
