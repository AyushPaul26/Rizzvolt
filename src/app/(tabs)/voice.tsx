import {
  Text,
  TextInput,
  View,
  Alert,
  Pressable,
  ScrollView,
} from "react-native";
import { useRef, useState } from "react";
import { router } from "expo-router";
import {
  Page,
  Card,
  Button,
  Toggle,
  Choices,
  Step,
  useStyles,
} from "../../components/ui";
import { useAppStore, update, Phrase, defaults } from "../../store/useAppStore";
import {
  speakAlert,
  stopVoice,
  formatMessage,
  useSpeechLog,
} from "../../features/speech/ttsService";
import { command } from "../../features/speech/whisperService";
import {
  styles,
  labels,
  keys,
  languages,
  preset,
} from "../../features/speech/presets";
import { Mic } from "../../components/voice/WhisperRecordButton";
import { useOnline } from "../../features/online/store";
import { Range, useEngine } from "../../components/voice/VoiceTools";
import { usePalette } from "../../constants/theme";
import { live } from "../../features/battery/headlessTask";
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function Editor({ type }: { type: Phrase }) {
  const css = useStyles(),
    p = usePalette(),
    s = useAppStore(),
    b = live((x) => x.sample);
  const [text, change] = useState(s.phrases[type]),
    [style, select] = useState("Custom");
  const cursor = useRef({ start: text.length, end: text.length }),
    input = useRef<React.ComponentRef<typeof TextInput>>(null);
  function insert(v: string) {
    const { start, end } = cursor.current;
    const next = text.slice(0, start) + v + text.slice(end);
    if (next.length > 240) return;
    change(next);
    select("Custom");
    const at = start + v.length;
    cursor.current = { start: at, end: at };
    requestAnimationFrame(() => input.current?.setSelection(at, at));
  }
  return (
    <View style={{ gap: 12 }}>
      <Text style={css.sub}>English styles or write your own</Text>
      <Choices
        value={style}
        items={styles}
        on={(v) => {
          select(v);
          if (v !== "Custom") change(preset(type, v));
          else input.current?.focus();
        }}
      />
      <TextInput
        ref={input}
        multiline
        accessibilityLabel={labels[type] + " message"}
        style={[css.input, { minHeight: 85 }]}
        value={text}
        onSelectionChange={(e) => (cursor.current = e.nativeEvent.selection)}
        onChangeText={(v) => {
          select("Custom");
          change(v);
        }}
        maxLength={240}
      />
      <Text style={css.sub}>{text.length}/240 · Tap to insert</Text>
      <View style={{ flexWrap: "wrap", gap: 6, flexDirection: "row" }}>
        {["level", "target", "name", "time", "temperature", "duration"].map(
          (id) => (
            <Pressable
              accessibilityRole="button"
              key={id}
              onPress={() => insert("{" + id + "}")}
              style={{
                backgroundColor: p.blush,
                borderRadius: 14,
                padding: 12,
              }}
            >
              <Text style={{ color: p.ink }}>{"{" + id + "}"}</Text>
            </Pressable>
          ),
        )}
      </View>
      <Mic
        accept={(v) => {
          change(v.slice(0, 240));
          select("Custom");
        }}
      />
      <Text style={css.sub}>
        “{formatMessage(text, b?.level ?? 0, b?.temp)}”
      </Text>
      <Button
        label="Play this message"
        disabled={!text.trim()}
        on={() => void speakAlert(type, b?.level ?? 0, true, b?.temp, text)}
      />
      <Feedback />
      <Button
        primary
        label={text === s.phrases[type] ? "Saved" : "Save message"}
        disabled={!text.trim() || text === s.phrases[type]}
        on={() => update({ phrases: { ...s.phrases, [type]: text.trim() } })}
      />
      <Button
        label="Restore default"
        on={() => {
          change(defaults.phrases[type]);
          select("Custom");
        }}
      />
    </View>
  );
}
function Feedback() {
  const css = useStyles(),
    status = useSpeechLog((x) => x.status);
  return status ? (
    <Text accessibilityLiveRegion="polite" style={css.sub}>
      {status}
    </Text>
  ) : null;
}
export default function Voice() {
  const s = useAppStore(),
    q = s.quietHours,
    css = useStyles(),
    p = usePalette(),
    { info, error } = useEngine(),
    key = useOnline((x) => x.dictation);
  const [open, set] = useState<Phrase | null>(null),
    [filter, search] = useState("");
  const voices = (info?.voices ?? []).filter(
    (v) =>
      (!s.language || v.language.split("-")[0] === s.language) &&
      v.id.toLowerCase().includes(filter.toLowerCase()),
  );
  function language(name: string) {
    const [code, messages] = languages[name];
    if (!info?.voices.some((v) => v.language.split("-")[0] === code)) {
      Alert.alert(
        "Offline voice missing",
        "Install " +
          name +
          " voice data in Android text-to-speech settings first.",
      );
      return;
    }
    const choose = () => update({ language: code, selectedVoiceId: null });
    Alert.alert(
      "Switch to " + name + "?",
      "Keep your messages or replace all seven with translated presets.",
      [
        { text: "Cancel" },
        { text: "Keep messages", onPress: choose },
        {
          text: "Use presets",
          onPress: () => {
            choose();
            update({
              phrases: Object.fromEntries(
                keys.map((k, i) => [k, messages[i]]),
              ) as typeof s.phrases,
            });
          },
        },
      ],
    );
  }
  return (
    <Page title="Voice studio">
      <Card>
        <Toggle
          label="Spoken alerts"
          value={s.voiceEnabled}
          on={(voiceEnabled) => {
            if (!voiceEnabled) stopVoice();
            update({ voiceEnabled });
          }}
        />
        <Text style={css.sub}>
          {!s.configured || !s.isServiceEnabled
            ? "Turn on Charging Guard on Home for automatic alerts."
            : info?.muted ||
              error ||
              (info?.voices.length
                ? "Your device reads the messages below."
                : info
                  ? "No offline voice found. Check diagnostics."
                  : "Checking speech…")}
        </Text>
        <Button
          label="Test voice & troubleshoot"
          primary
          on={() => router.push("/diagnostics")}
        />
        <Feedback />
      </Card>
      <Card>
        <Range
          label="Charging target"
          value={s.targetChargePercent}
          min={1}
          max={100}
          choices={[70, 75, 80, 85, 90, 95, 100]}
          suffix="%"
          on={(targetChargePercent) => update({ targetChargePercent })}
        />
        <Text style={css.sub}>
          Rizzvolt reminds you to unplug. It cannot stop power delivery.
        </Text>
        <Range
          label="Low battery"
          min={1}
          max={50}
          choices={[10, 15, 20, 25, 30]}
          suffix="%"
          value={s.lowPercent}
          on={(lowPercent) => update({ lowPercent })}
        />
        <Range
          label="Temperature alert"
          min={35}
          max={55}
          choices={[38, 40, 45]}
          suffix=" °C"
          value={s.highTemp}
          on={(highTemp) => update({ highTemp })}
        />
      </Card>
      <Text style={css.title}>Your messages</Text>
      <TextInput
        accessibilityLabel="Nickname"
        placeholder="Nickname (optional)"
        placeholderTextColor={p.muted}
        style={css.input}
        value={s.nickname}
        maxLength={36}
        onChangeText={(nickname) => update({ nickname })}
      />
      {keys.map((k) => (
        <Card key={k}>
          <Toggle
            label={labels[k]}
            value={!s.disabledAlerts.includes(k)}
            on={(v) =>
              update({
                disabledAlerts: v
                  ? s.disabledAlerts.filter((x) => x !== k)
                  : [...s.disabledAlerts, k],
              })
            }
          />
          <Text numberOfLines={2} style={css.sub}>
            {s.phrases[k]}
          </Text>
          <Button
            label={open === k ? "Close editor" : "Edit & preview"}
            on={() => set(open === k ? null : k)}
          />
          {open === k && <Editor type={k} />}
        </Card>
      ))}
      <Card>
        <Text style={css.title}>Language & voice</Text>
        <Text style={css.sub}>
          {s.language || "System language"} ·{" "}
          {s.selectedVoiceId || "Automatic offline voice"}
        </Text>
        <Choices
          items={Object.keys(languages)}
          value={
            Object.keys(languages).find(
              (k) => languages[k][0] === s.language,
            ) ?? ""
          }
          on={language}
        />
        <Button
          label="Use device default"
          on={() => update({ language: "", selectedVoiceId: null })}
        />
        <TextInput
          accessibilityLabel="Search installed voices"
          placeholder="Search offline voices"
          placeholderTextColor={p.muted}
          style={css.input}
          value={filter}
          onChangeText={search}
        />
        <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
          {voices.map((v) => (
            <Button
              key={v.id}
              label={v.id}
              primary={v.id === s.selectedVoiceId}
              on={() => update({ selectedVoiceId: v.id })}
            />
          ))}
        </ScrollView>
        {(["speechRate", "speechPitch"] as const).map((k) => (
          <Range
            key={k}
            label={k === "speechRate" ? "Speed" : "Pitch"}
            value={s[k]}
            min={0.5}
            max={2}
            step={0.1}
            suffix="×"
            choices={[0.8, 1, 1.2]}
            on={(v) => update({ [k]: v })}
          />
        ))}
        <Button
          label="Play selected voice"
          on={() =>
            void speakAlert(
              "onPlugIn",
              live.getState().sample?.level ?? 0,
              true,
            )
          }
        />
        <Feedback />
      </Card>
      <Card>
        <Toggle
          label="Quiet hours"
          value={q.enabled}
          on={(enabled) => update({ quietHours: { ...q, enabled } })}
        />
        {q.enabled && (
          <>
            <Choices
              items={["Bedtime", "Work hours", "Custom"]}
              value={
                q.startHour === 23 && q.endHour === 7
                  ? "Bedtime"
                  : q.startHour === 9 && q.endHour === 17
                    ? "Work hours"
                    : "Custom"
              }
              on={(name) => {
                if (name !== "Custom")
                  update({
                    quietHours: {
                      enabled: true,
                      startHour: name === "Bedtime" ? 23 : 9,
                      endHour: name === "Bedtime" ? 7 : 17,
                    },
                  });
              }}
            />
            {(["startHour", "endHour"] as const).map((k) => (
              <Step
                key={k}
                label={k === "startHour" ? "From" : "Until"}
                value={String(q[k]).padStart(2, "0") + ":00"}
                on={(d) =>
                  update({ quietHours: { ...q, [k]: (q[k] + d + 24) % 24 } })
                }
              />
            ))}
            <Text style={css.sub}>
              Select start days. Equal hours mute all day. Previews skip quiet
              hours.
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {days.map((d, i) => (
                <Button
                  key={d}
                  label={d}
                  primary={s.weekdays.includes(i)}
                  on={() =>
                    update({
                      weekdays: s.weekdays.includes(i)
                        ? s.weekdays.filter((x) => x !== i)
                        : [...s.weekdays, i],
                    })
                  }
                />
              ))}
            </View>
          </>
        )}
      </Card>
      <Card>
        <Text style={css.title}>Voice commands</Text>
        <Text style={css.sub}>
          {key
            ? "Try “Set alarm to 80 percent” or “Mute voice”."
            : "Optional online dictation is off. All editors work offline."}
        </Text>
        <Mic
          accept={(v) =>
            Alert.alert(command(v) ? "Updated" : "Command not recognized", v)
          }
        />
        <Button label="Online preferences" on={() => router.push("/online")} />
      </Card>
    </Page>
  );
}
