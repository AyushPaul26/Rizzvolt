import { useState } from "react";
import { Text, Share, Alert, TextInput } from "react-native";
import { update, useAppStore, disk } from "../store/useAppStore";
import {
  Card,
  Button,
  Page,
  useStyles,
  Choices,
  Step,
  Toggle,
} from "../components/ui";
import { usePalette } from "../constants/theme";
export const targets = ["70", "75", "80", "85", "90", "95", "100"];
type Profile = { target: number; voice: boolean; quiet: boolean };
const presets: Record<string, Profile> = {
  "Daily Care": { target: 85, voice: true, quiet: false },
  Overnight: { target: 80, voice: true, quiet: true },
  "Quick Top-Up": { target: 70, voice: true, quiet: false },
  Travel: { target: 100, voice: true, quiet: false },
  Silent: { target: 85, voice: false, quiet: false },
};
function parse(input: string): Profile | undefined {
  try {
    const { target, voice, quiet } = JSON.parse(input);
    if (
      Number.isInteger(target) &&
      target >= 1 &&
      target <= 100 &&
      typeof voice === "boolean" &&
      typeof quiet === "boolean"
    )
      return { target, voice, quiet };
  } catch {}
  return undefined;
}
export default function Profiles() {
  const s = useAppStore(),
    css = useStyles(),
    p = usePalette();
  const [selected, set] = useState("Custom"),
    [paste, edit] = useState(""),
    [saved, save] = useState(() =>
      parse(disk.getString("archtin.saved") ?? ""),
    ),
    [notice, announce] = useState("");
  const [draft, change] = useState<Profile>({
    target: s.targetChargePercent,
    voice: s.voiceEnabled,
    quiet: s.quietHours.enabled,
  });
  function custom(values: Partial<Profile>) {
    change({ ...draft, ...values });
    set("Custom");
    announce("");
  }
  return (
    <Page title="Charging profiles">
      <Text style={css.sub}>
        Choose a starting point, adjust it and tap Apply. Your target is a
        reminder. Rizzvolt cannot disconnect the charger.
      </Text>
      <Card>
        <Choices
          items={[...Object.keys(presets), "Custom"]}
          value={selected}
          on={(name) => {
            set(name);
            announce("");
            if (presets[name]) change(presets[name]);
          }}
        />
        <Step
          label="Target"
          value={draft.target + "%"}
          on={(d) =>
            custom({ target: Math.min(100, Math.max(1, draft.target + d)) })
          }
        />
        <Toggle
          label="Voice alerts"
          value={draft.voice}
          on={(voice) => custom({ voice })}
        />
        <Toggle
          label="Night schedule"
          value={draft.quiet}
          on={(quiet) => custom({ quiet })}
        />
        <Text style={css.sub}>
          Night schedule sets quiet hours to 23:00–07:00 every day. Customize
          days and times in Voice after applying.
        </Text>
        <Button
          primary
          label="Apply profile"
          on={() => {
            update({
              targetChargePercent: draft.target,
              voiceEnabled: draft.voice,
              quietHours: draft.quiet
                ? { enabled: true, startHour: 23, endHour: 7 }
                : { ...s.quietHours, enabled: false },
              weekdays: draft.quiet ? [0, 1, 2, 3, 4, 5, 6] : s.weekdays,
            });
            announce("Applied · " + draft.target + "% target");
          }}
        />
        <Button
          label="Save as my preset"
          on={() => {
            disk.set("archtin.saved", JSON.stringify(draft));
            save(draft);
            announce("Preset saved on this device");
          }}
        />
        {saved && <Button label="Load my preset" on={() => custom(saved)} />}
        {notice && (
          <Text accessibilityLiveRegion="polite" style={css.sub}>
            {notice}
          </Text>
        )}
      </Card>
      <Card>
        <Text style={css.title}>Profile backup</Text>
        <Text style={css.sub}>
          Share the target, voice switch and night schedule switch as text.
          Paste a saved profile to review before applying.
        </Text>
        <Button
          label="Share profile"
          on={() =>
            Share.share({ message: JSON.stringify(draft) }).catch(() =>
              Alert.alert("No sharing app available"),
            )
          }
        />
        <TextInput
          accessibilityLabel="Saved profile text"
          value={paste}
          onChangeText={edit}
          placeholder="Paste profile text"
          placeholderTextColor={p.muted}
          style={css.input}
          maxLength={180}
        />
        <Button
          label="Review backup"
          on={() => {
            const restored = parse(paste);
            if (!restored)
              return Alert.alert(
                "Invalid profile",
                "Paste the complete text from Share profile.",
              );
            custom(restored);
            edit("");
            Alert.alert(
              "Profile loaded",
              "Review it above, then tap Apply profile.",
            );
          }}
        />
      </Card>
    </Page>
  );
}
