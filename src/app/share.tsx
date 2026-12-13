import { Alert, Image, Linking, Share, Text, View } from "react-native";
import { Button, Card, Page, useStyles } from "../components/ui";
import { developer } from "../constants/developer";
const url = developer.repository + "/releases/latest/download/Rizzvolt.apk";
export default function ShareApp() {
  const css = useStyles();
  return (
    <Page title="Share App">
      <Card>
        <Text style={css.title}>Scan to download Rizzvolt</Text>
        <Text style={css.sub}>
          Open the camera on another Android phone and tap the link to download
          the APK from GitHub.
        </Text>
        <View style={{ alignItems: "center" }}>
          <Image
            source={require("../../assets/branding/download.png")}
            accessibilityLabel="QR code for the Rizzvolt Android download"
            accessible
            resizeMode="contain"
            style={{
              backgroundColor: "#fff",
              width: "100%",
              maxWidth: 300,
              aspectRatio: 1,
              height: undefined,
            }}
          />
        </View>
        <Text style={[css.sub, { textAlign: "center" }]} selectable>
          {url}
        </Text>
        <Button
          primary
          label="Share download link"
          on={() =>
            void Share.share({
              message: "Download Rizzvolt for Android\n" + url,
            }).catch(() => Alert.alert("Select the link above to copy it."))
          }
        />
        <Button
          label="View releases on GitHub"
          on={() =>
            void Linking.openURL(developer.repository + "/releases").catch(() =>
              Alert.alert("Could not open GitHub"),
            )
          }
        />
      </Card>
      <Text style={css.sub}>
        For ARM64 Android phones. This is a preview build. Only install APKs
        from sources you trust.
      </Text>
    </Page>
  );
}
