import { Text, Linking, Alert } from "react-native";
import { router } from "expo-router";
import { Button, Card, Page, useStyles } from "../components/ui";
import { usePalette } from "../constants/theme";
import credits from "../constants/credits.json";
export default function Credits() {
  const css = useStyles(),
    p = usePalette();
  return (
    <Page title="Privacy & credits">
      <Card>
        <Text style={css.title}>On your phone</Text>
        <Text style={css.sub}>
          Settings, messages, battery history, diagnostic events and imported
          pictures stay in app storage. Anyone nearby may see the lock-screen
          image or hear alerts. Delete sessions in Insights. Clearing Android
          app storage erases local preferences, pictures and history.
        </Text>
        <Text style={css.title}>Optional connections</Text>
        <Text style={css.sub}>
          Your speech engine may use online voices. Online photo searches go to
          Openverse and photos load from Wikimedia Commons. Sending a recording
          to Groq uses your personal key. You can remove the key and disable
          online services in Settings. Android may retain cached media. Sharing
          or opening links uses the app you choose.
        </Text>
        <Button
          label="Manage online services"
          on={() => router.push("/online")}
        />
      </Card>
      <Card>
        <Text style={css.title}>Open-source licenses</Text>
        <Text style={css.sub}>
          Includes Expo and React Native. See the source distribution for
          package notices, license terms and the privacy policy. Direct
          dependencies are listed below.
        </Text>
        {credits.libraries.map((x) => (
          <Text key={x} style={css.sub}>
            {x}
          </Text>
        ))}
      </Card>
      <Card>
        <Text style={css.title}>Wallpaper credits</Text>
        <Text style={css.sub}>
          Twenty photographs shared under CC0 1.0. Tap to open the original
          source. Five illustrations were generated for this app.
        </Text>
        {credits.photos.map((x) => (
          <Text
            accessibilityRole="link"
            key={x.name}
            style={{ color: p.accent, paddingVertical: 12 }}
            onPress={() =>
              Linking.openURL(x.url).catch(() =>
                Alert.alert("Open in browser", x.url),
              )
            }
          >
            {x.name} · {x.author} ↗
          </Text>
        ))}
      </Card>
    </Page>
  );
}
