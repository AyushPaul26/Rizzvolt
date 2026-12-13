import { View, Text, Alert } from "react-native";
import { useRef, useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { useEngine } from "../components/voice/VoiceTools";
import { Card, Button, Page, useStyles } from "../components/ui";
import { useAppStore, update } from "../store/useAppStore";
import {
  speech,
  quietNow,
  speakAlert,
  useSpeechLog,
  stopVoice,
} from "../features/speech/ttsService";
import { keys } from "../features/speech/presets";
import { live } from "../features/battery/headlessTask";
export default function Diagnostics() {
  const css = useStyles(),
    log = useSpeechLog(),
    { info, error, refresh } = useEngine(),
    s = useAppStore(),
    b = live((x) => x.sample);
  const [testing, set] = useState(false),
    running = useRef(false);
  useFocusEffect(
    useCallback(
      () => () => {
        if (running.current) {
          running.current = false;
          stopVoice();
        }
      },
      [],
    ),
  );
  const open = (v: boolean) =>
    speech.settings(v).catch((e) => Alert.alert("Android settings", e.message));
  async function all() {
    if (running.current) {
      running.current = false;
      stopVoice();
      set(false);
      return;
    }
    running.current = true;
    set(true);
    for (const k of keys) {
      if (
        !running.current ||
        !(await speakAlert(k, b?.level ?? 0, true, b?.temp))
      )
        break;
    }
    running.current = false;
    set(false);
  }
  return (
    <Page title="Voice check">
      <Card>
        <Text style={css.title}>
          {error ||
            info?.muted ||
            (!info
              ? "Checking Android…"
              : !info.engine
                ? "Speech engine unavailable"
                : !info.voices.length
                  ? "Install offline voice data"
                  : "Ready for a voice test")}
        </Text>
        <Text style={css.sub}>
          Before testing, check your media volume and Bluetooth output. Tests
          bypass Rizzvolt’s quiet hours. Android sound settings still apply.
        </Text>
        <Button
          primary
          disabled={testing}
          label="Test media output"
          on={() =>
            void speakAlert(
              "onPlugIn",
              b?.level ?? 0,
              true,
              b?.temp,
              "This is an Rizzvolt sound check.",
            )
          }
        />
        <Button
          disabled={testing}
          label="Play connection message"
          on={() => void speakAlert("onPlugIn", b?.level ?? 0, true, b?.temp)}
        />
        <Button
          label={testing ? "Stop testing" : "Test all seven messages"}
          on={all}
        />
        <Text accessibilityLiveRegion="polite" style={css.title}>
          {log.status ?? "No recent tests"}
        </Text>
        <Text style={css.sub}>
          Completion is reported by Android. Confirm you heard it on the
          expected device.
        </Text>
      </Card>
      <Card>
        {Object.entries({
          "Charging Guard": b?.monitor ? "Running" : "Not running",
          Voice: s.voiceEnabled ? "Enabled" : "Off",
          "Quiet hours": quietNow()
            ? "Muted now"
            : s.quietHours.enabled
              ? "Scheduled"
              : "Off",
          Engine: info?.engine,
          Language: s.language || info?.defaultLanguage,
          "Voice selected": s.selectedVoiceId || "Automatic",
          "Offline voices": info?.voices.length,
          "Media volume": info ? info.volume + " / " + info.max : undefined,
          Output: info?.output,
          "Last event": log.event,
          "Last attempt": log.attempt,
          "Last completion": log.success,
          "Last error": log.error,
        }).map(([label, value]) => (
          <View key={label}>
            <Text style={css.title}>{label}</Text>
            <Text selectable style={css.sub}>
              {value ?? "—"}
            </Text>
          </View>
        ))}
      </Card>
      <Card>
        <Button label="Refresh voices & volume" on={refresh} />
        <Button label="Android speech settings" on={() => open(true)} />
        <Button label="Open sound settings" on={() => open(false)} />
        <Button
          label="Reset voice, speed & pitch"
          on={() =>
            update({
              selectedVoiceId: null,
              language: "",
              speechRate: 1,
              speechPitch: 1,
            })
          }
        />
        <Text style={css.sub}>
          In Android settings, choose a text-to-speech engine, install voice
          data for your language and try its sample. Return here and tap
          Refresh.
        </Text>
      </Card>
    </Page>
  );
}
