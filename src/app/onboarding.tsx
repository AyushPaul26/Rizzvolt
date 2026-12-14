import { Text, View, Linking, AppState, Alert } from "react-native";
import { useEffect, useState, useCallback } from "react";
import { router, useLocalSearchParams } from "expo-router";
import notifee from "@notifee/react-native";
import { CheckCircle2, Info } from "lucide-react-native";
import {
  Page,
  Card,
  Button,
  Toggle,
  Choices,
  useStyles,
} from "../components/ui";
import { Mark } from "../components/ui/Mark";
import { Guard } from "../native/oemPermissions";
import { live, enable, refresh } from "../features/battery/headlessTask";
import {
  speech,
  speakAlert,
  useSpeechLog,
  type EngineInfo,
} from "../features/speech/ttsService";
import { useAppStore, update, disk } from "../store/useAppStore";
import { usePalette } from "../constants/theme";
import { ThemeList } from "./appearance";
const titles = [
  "Welcome to Rizzvolt",
  "Choose your style",
  "Set a goal",
  "Meet your voice",
  "Set up Guard",
  "Check your setup",
];
export default function Setup() {
  const { sample: b, error } = live(),
    s = useAppStore(),
    p = usePalette(),
    css = useStyles(),
    log = useSpeechLog();
  const params = useLocalSearchParams<{ step?: string }>();
  const [step, go] = useState(params.step === "4" || s.configured ? 4 : 0);
  const [notified, notify] = useState(false),
    [info, report] = useState<EngineInfo>(),
    [busy, wait] = useState(false),
    [tested, result] = useState<boolean>();
  const guard = s.configured && s.isServiceEnabled;
  const check = useCallback(() => {
    void refresh();
    void notifee
      .getNotificationSettings()
      .then((r) => notify(r.authorizationStatus >= 1))
      .catch(() => notify(false));
    if (step === 5 || step === 3)
      void speech
        .inspect()
        .then(report)
        .catch(() => report(undefined));
  }, [step]);
  useEffect(() => {
    disk.set("archtin.welcome", true);
    check();
    const sub = AppState.addEventListener("change", (v) => {
      if (v === "active") check();
    });
    return () => sub.remove();
  }, [check]);
  function finish() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }
  function open(overlay: boolean) {
    return Guard.settings(overlay)
      .catch(() => Linking.openSettings())
      .catch(() =>
        Alert.alert("Open Android Settings and search for Rizzvolt."),
      );
  }
  async function test() {
    result(await speakAlert("onPlugIn", b?.level ?? 0, true, b?.temp));
  }
  const checks: [string, boolean, string][] = [
    [
      "Charging monitor",
      guard && !!b?.monitor,
      "Start Guard or reopen Rizzvolt",
    ],
    ["Notifications", notified, "Allow in Android settings"],
    [
      "Lock screen",
      s.showOverlayOnLockScreen && !!b?.overlay,
      "Optional · Review display access",
    ],
    [
      "Battery restrictions",
      !!b?.free,
      "Optional · Optimization may pause alerts",
    ],
    [
      "Voice engine",
      !!info?.engine,
      info ? "Check TTS settings" : "Check voice diagnostics",
    ],
    [
      "Selected voice",
      !!info?.voices.some(
        (v) => !s.selectedVoiceId || v.id === s.selectedVoiceId,
      ),
      "Choose an installed voice",
    ],
    [
      "Test announcement",
      tested === true,
      tested === false ? "Review voice diagnostics" : "Tap Test below",
    ],
  ];
  return (
    <Page key={step} title={titles[step]}>
      <View style={{ flexDirection: "row", gap: 5 }}>
        {titles.map((t, i) => (
          <View
            key={t}
            style={{
              height: 5,
              flex: 1,
              backgroundColor: i <= step ? p.accent : p.line,
              borderRadius: 8,
            }}
          />
        ))}
      </View>
      {step === 0 && (
        <Card>
          <Mark size={80} />
          <Text style={css.title}>The Charging Safeguard App</Text>
          <Text style={css.sub}>
            Pick a wallpaper, choose a target and hear an alert when it’s time
            to unplug. Rizzvolt can remind you, but only your phone can control
            charging.
          </Text>
          <Text style={css.sub}>
            Free to use. No ads or account. You can skip setup and return from
            Settings.
          </Text>
        </Card>
      )}
      {step === 1 && <ThemeList />}
      {step === 2 && (
        <Card>
          <Text style={css.title}>Remind me at {s.targetChargePercent}%</Text>
          <Choices
            items={["70%", "75%", "80%", "85%", "90%", "95%", "100%"]}
            value={s.targetChargePercent + "%"}
            on={(v) => update({ targetChargePercent: parseInt(v, 10) })}
          />
          <Text style={css.sub}>
            Try 85% for everyday use or set a custom target in Voice.
          </Text>
        </Card>
      )}
      {step === 3 && (
        <Card>
          <Toggle
            label="Spoken alerts"
            value={s.voiceEnabled}
            on={(voiceEnabled) => update({ voiceEnabled })}
          />
          <Text style={css.sub}>
            Voice uses your Android speech engine and media volume. Choose an
            installed offline voice for use without internet. Previews play even
            when alerts are muted.
          </Text>
          <Button label="Preview plug-in voice" on={test} />
          <Text style={css.sub}>
            {log.status ?? "Adjust messages and languages in Voice."}
          </Text>
          <Button label="Open Voice studio" on={() => router.push("/voice")} />
        </Card>
      )}
      {step === 4 && (
        <>
          <Card>
            <Text style={css.title}>1 · Notifications</Text>
            <Text style={css.sub}>
              Guard displays a persistent notification and stores charge levels,
              temperature and session times on this phone. Tap Start Guard below
              and choose Allow.
            </Text>
            <Button
              label={
                notified
                  ? "Allowed · Review notifications"
                  : "Open notifications"
              }
              on={() =>
                notifee
                  .openNotificationSettings()
                  .catch(() => Linking.openSettings())
              }
            />
          </Card>
          <Card>
            <Text style={css.title}>2 · Display over other apps</Text>
            <Toggle
              label="Charging wallpaper"
              value={s.showOverlayOnLockScreen}
              on={(showOverlayOnLockScreen) =>
                update({ showOverlayOnLockScreen })
              }
            />
            <Text style={css.sub}>
              Optional. Select Rizzvolt and allow display over other apps. Your
              photo can appear over the lock screen before you unlock. This
              permission does not give Rizzvolt access to your other apps’ data.
            </Text>
            <Button
              label={
                b?.overlay
                  ? "Allowed · Review display access"
                  : "Open display access"
              }
              on={() => open(true)}
            />
          </Card>
          <Card>
            <Text style={css.title}>3 · Background activity</Text>
            <Text style={css.sub}>
              If alerts stop, select All apps, find Rizzvolt and choose Don’t
              optimize. This can increase battery use. Keep optimization on if
              alerts work.
            </Text>
            <Button
              label={
                b?.free ? "Unrestricted · Review" : "Review battery settings"
              }
              on={() => open(false)}
            />
            <Button label="Help for my phone" on={() => router.push("/help")} />
          </Card>
          {error && <Text style={css.sub}>{error}</Text>}
          <Button
            primary
            disabled={busy}
            label={guard ? "Check setup" : busy ? "Starting…" : "Start Guard"}
            on={async () => {
              wait(true);
              try {
                if (!guard) await enable(true);
                if (useAppStore.getState().isServiceEnabled) go(5);
                else check();
              } finally {
                wait(false);
              }
            }}
          />
          {!guard && <Button label="Check without starting" on={() => go(5)} />}
        </>
      )}
      {step === 5 && (
        <>
          <Card>
            {checks.map(([label, ok, detail]) => (
              <View key={label} style={css.row}>
                {ok ? (
                  <CheckCircle2 color={p.dark ? "#99DFC2" : "#216B51"} />
                ) : (
                  <Info color={p.dark ? "#FFD592" : "#976007"} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={css.title}>{label}</Text>
                  <Text style={css.sub}>{ok ? "Ready" : detail}</Text>
                </View>
              </View>
            ))}
            <Button label="Recheck" on={check} />
            <Button label="Test announcement" on={test} />
            <Text accessibilityLiveRegion="polite" style={css.sub}>
              {log.status ?? "Listen for the spoken preview."} Engine completion
              cannot confirm audible sound.
            </Text>
            <Button
              label="Voice diagnostics"
              on={() => router.push("/diagnostics")}
            />
          </Card>
          <Button primary label="Finish" on={finish} />
        </>
      )}
      {step < 4 && (
        <Button
          primary
          label={step === 0 ? "Get started" : "Continue"}
          on={() => go(step + 1)}
        />
      )}
      {step > 0 && <Button label="Previous step" on={() => go(step - 1)} />}
      {step !== 5 && <Button label="Skip for now" on={finish} />}
    </Page>
  );
}
