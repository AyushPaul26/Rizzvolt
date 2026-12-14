import { Text, Linking, Alert, Platform } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { Button, Card, Choices, Page, useStyles } from "../components/ui";
const tips: Record<string, string> = {
  Samsung:
    "In Settings, search Background usage limits. Check Sleeping apps and Deep sleeping apps. If needed, add Rizzvolt to Never auto sleeping apps.",
  Xiaomi:
    "Settings → Apps → Background autostart. Allow Rizzvolt if it is listed. You can also check Rizzvolt’s Battery saver setting for No restrictions.",
  Realme:
    "Look in Battery → App battery management → Rizzvolt. Check Allow background activity and, if available, Allow auto launch.",
  Oppo: "Look in App info → Battery usage. Check Allow background activity for Rizzvolt. Search Settings for Auto launch if needed.",
  OnePlus:
    "Open Rizzvolt’s App info → Battery usage. Review Allow background activity or choose Unrestricted where available.",
  Vivo: "Search Settings for Background power consumption management and choose Rizzvolt. Some devices also offer Autostart in iManager.",
  Pixel:
    "Open App info → App battery usage. Check Allow background usage. Use Unrestricted only if optimized mode interrupts alerts.",
  Motorola:
    "Open App info → Battery or App battery usage. If present, allow background usage for Rizzvolt and check for app-specific restrictions.",
  Nothing:
    "Long-press Rizzvolt → App info → Battery. Look for Unrestricted if alerts stop while the screen is off.",
  Other:
    "Open App info for Rizzvolt. Check Notifications, then Battery or App battery usage. Search Settings for Background usage and Auto-start.",
};
export default function Help() {
  const css = useStyles();
  const [brand, set] = useState(() => {
    const model =
      Platform.OS === "android"
        ? Platform.constants.Manufacturer.toLowerCase()
        : "";
    return model === "google"
      ? "Pixel"
      : /xiaomi|redmi|poco/.test(model)
        ? "Xiaomi"
        : (Object.keys(tips).find((x) => model.includes(x.toLowerCase())) ??
          "Other");
  });
  return (
    <Page title="Help & device guides">
      <Card>
        <Text style={css.title}>Alerts stop in the background</Text>
        <Text style={css.sub}>
          Open Rizzvolt after restarting or force-stopping the app. Switch on
          Guard and check for its notification. If alerts still stop, check your
          device below. Menu names vary by Android release.
        </Text>
        <Choices items={Object.keys(tips)} value={brand} on={set} />
        <Text style={css.sub}>{tips[brand]}</Text>
        <Button
          label="Open Rizzvolt app info"
          on={() =>
            Linking.openSettings().catch(() =>
              Alert.alert("Search Android settings for Rizzvolt."),
            )
          }
        />
        <Button
          label="Review permissions"
          on={() => router.push("/onboarding?step=4")}
        />
      </Card>
      <Card>
        <Text style={css.title}>Why can’t I hear an alert?</Text>
        <Text style={css.sub}>
          Check media volume, Bluetooth output and quiet hours. In Android
          settings, search Text-to-speech output and download voice data for
          your language. Device voices may need internet access.
        </Text>
        <Button
          label="Run voice diagnostics"
          on={() => router.push("/diagnostics")}
        />
      </Card>
      <Card>
        <Text style={css.title}>Photos & microphone</Text>
        <Text style={css.sub}>
          Gallery opens Android’s picker. Choose only images you want shown,
          even before unlocking. Type messages without microphone access. If
          using optional dictation, allow microphone access when recording. You
          can revoke it in App info → Permissions.
        </Text>
        <Text style={css.title}>Will Rizzvolt stop charging?</Text>
        <Text style={css.sub}>
          No. Rizzvolt announces a target. Use your phone’s built-in charge
          limit if supported.
        </Text>
        <Button
          label="Contact the developer"
          on={() => router.push("/about")}
        />
      </Card>
    </Page>
  );
}
