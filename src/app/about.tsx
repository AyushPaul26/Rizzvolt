import { View, Text, Share, Alert, Linking } from "react-native";
import Constants from "expo-constants";
import { router } from "expo-router";
import {
  Globe,
  Code2,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
} from "lucide-react-native";
import { developer as d } from "../constants/developer";
import { usePalette } from "../constants/theme";
import { Button, Card, Entry, Page, useStyles } from "../components/ui";
import { Mark } from "../components/ui/Mark";
function open(url: string) {
  void Linking.openURL(url).catch(() =>
    Alert.alert("Unable to open this link", url),
  );
}
function share(message: string) {
  void Share.share({ message }).catch(() =>
    Alert.alert("No sharing app available"),
  );
}
export default function About() {
  const css = useStyles(),
    p = usePalette(),
    version = Constants.expoConfig?.version ?? "2.0.0";
  return (
    <Page title="About Rizzvolt">
      <Card>
        <View style={css.row}>
          <Mark size={62} />
          <View style={{ flex: 1 }}>
            <Text style={css.title}>The Charging Safeguard App</Text>
            <Text style={css.sub}>Version {version}</Text>
          </View>
        </View>
        <Text style={css.sub}>
          I built Rizzvolt to make charging feel a little more personal. Choose
          a picture that makes you smile and let a familiar phrase remind you
          when to unplug.
        </Text>
        <Text style={css.sub}>
          Free to use, with no ads, subscriptions or tracking. Thank you for
          trying my work.
        </Text>
        <View style={[css.row, { justifyContent: "flex-start" }]}>
          <View
            style={{
              backgroundColor: p.blush,
              width: 50,
              height: 50,
              borderRadius: 25,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={[css.title, { fontFamily: "serif" }]}>
              {d.name
                .split(" ")
                .map((t) => t[0])
                .join("")}
            </Text>
          </View>
          <View>
            <Text style={css.title}>{d.name}</Text>
            <Text style={css.sub}>Creator & developer</Text>
          </View>
        </View>
      </Card>
      <Card>
        <Text style={css.kicker}>Contact the developer</Text>
        <Entry
          title="Message Vansh"
          detail="LinkedIn · Feedback and support"
          icon={MessageCircle}
          on={() => open(d.linkedin)}
        />
        {d.email && (
          <Entry
            title={d.email}
            icon={MessageCircle}
            on={() => open("mailto:" + d.email)}
          />
        )}
        <Entry title="GitHub profile" icon={Code2} on={() => open(d.github)} />
        {d.repository && (
          <Entry
            title="Source code"
            icon={ExternalLink}
            on={() => open(d.repository!)}
          />
        )}
        <Entry
          title="Developer portfolio"
          icon={Globe}
          on={() => open(d.portfolio)}
        />
        <Text style={css.sub}>
          Share a draft with Vansh using a messaging app. Remove private details
          before sending.
        </Text>
        <Button
          label="Report a bug"
          on={() =>
            share(
              "Rizzvolt " +
                version +
                " · Bug report\nPhone model and Android version:\nSteps to reproduce:\nExpected result:\nWhat happened:",
            )
          }
        />
        <Button
          label="Request a feature"
          on={() =>
            share(
              "Rizzvolt · Feature idea\nWhat I would like to do:\nHow it would help:",
            )
          }
        />
      </Card>
      <Card>
        <Text style={css.title}>What’s new in 2.0</Text>
        <Text style={css.sub}>
          VoltVision is now Rizzvolt. Explore voice diagnostics, rotating
          wallpapers, new palettes and charging profiles.
        </Text>
        <Entry
          icon={ShieldCheck}
          title="Privacy, licenses & credits"
          on={() => router.push("/credits")}
        />
        <Button primary label="Share App" on={() => router.push("/share")} />
      </Card>
      <Text style={[css.sub, { textAlign: "center" }]}>
        Made with ❤️ by {d.name}
      </Text>
    </Page>
  );
}
