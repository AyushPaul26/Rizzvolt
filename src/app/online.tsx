import { useState } from "react";
import { TextInput, Text, Alert, Linking } from "react-native";
import { router } from "expo-router";
import { Page, Card, Toggle, Button } from "../components/ui";
import { usePalette } from "../constants/theme";
import {
  clearSearch,
  setImages,
  setKey,
  useOnline,
} from "../features/online/store";

export default function Online() {
  const { images, dictation } = useOnline();
  const [value, change] = useState(""),
    [busy, wait] = useState(false);
  const p = usePalette(),
    body = { color: p.muted, lineHeight: 21 },
    title = { color: p.ink, fontSize: 18, fontWeight: "600" as const };
  async function save(remove = false) {
    if (busy) return;
    if (!remove && !value.trim()) {
      Alert.alert("Enter your own Groq API key first.");
      return;
    }
    wait(true);
    try {
      await setKey(remove ? "" : value);
      change("");
      Alert.alert(
        remove ? "Key removed" : "Key saved on this device",
        remove
          ? "You can still type your messages."
          : "The key will be checked when you send your first recording.",
      );
    } catch {
      Alert.alert(
        "Could not update the key",
        "Check your device storage and key format. Groq keys begin with gsk_.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <Page title="Online services">
      <Text style={body}>
        Both services are optional. You can always use bundled wallpapers, type
        messages and use installed offline voices.
      </Text>
      <Card>
        <Toggle label="Online photos" value={images} on={setImages} />
        <Text style={body}>
          Searches go to Openverse. Viewing a result may contact Wikimedia
          Commons. We show photos marked CC0. Check the original page before
          sharing. Turning search off clears the last query and results. Saved
          wallpapers stay on this phone.
        </Text>
        {images && (
          <>
            <Button
              label="Browse wallpapers"
              on={() => router.navigate("/wallpapers")}
            />
            <Button
              label="Clear last search"
              on={() => {
                clearSearch();
                Alert.alert("Search cache cleared");
              }}
            />
          </>
        )}
      </Card>
      <Card>
        <Text style={title}>Groq dictation</Text>
        <Text style={body}>
          Use a personal key to unlock recording in Voice. Rizzvolt stores the
          key in encrypted Android storage. Only clips you explicitly send go to
          Groq for transcription. Check your provider’s quota and terms before
          using this service.
        </Text>
        <Text style={body}>
          {dictation ? "A key is saved on this device." : "No key saved."}
        </Text>
        <TextInput
          value={value}
          onChangeText={change}
          style={{
            padding: 14,
            borderRadius: 16,
            backgroundColor: p.bg,
            color: p.ink,
          }}
          maxLength={244}
          placeholder={dictation ? "Replacement key" : "Personal API key"}
          placeholderTextColor={p.muted}
          accessibilityLabel="Groq API key"
          secureTextEntry
          autoCorrect={false}
          autoComplete="off"
          autoCapitalize="none"
          importantForAutofill="no"
        />
        <Button
          primary
          label={busy ? "Saving…" : dictation ? "Replace key" : "Save key"}
          on={() => save()}
        />
        {dictation && <Button label="Remove key" on={() => save(true)} />}
        <Button
          label="Open Groq console"
          on={() =>
            Linking.openURL("https://console.groq.com/keys").catch(() =>
              Alert.alert("No browser available"),
            )
          }
        />
      </Card>
      <Button
        label="Back"
        on={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      />
    </Page>
  );
}
