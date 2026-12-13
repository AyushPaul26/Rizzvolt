import { Text } from "react-native";
import { router } from "expo-router";
import {
  QrCode,
  BatteryCharging,
  SlidersHorizontal,
  Palette,
  GalleryHorizontalEnd,
  Volume2,
  Wallpaper,
  ShieldCheck,
  Headphones,
  Cloud,
  Heart,
  LifeBuoy,
  LockKeyhole,
} from "lucide-react-native";
import { Page, Card, Entry, useStyles } from "../../components/ui";
import { useAppearance } from "../../constants/theme";
import { useAppStore } from "../../store/useAppStore";
export default function Settings() {
  const s = useAppStore(),
    css = useStyles(),
    name = useAppearance((t) => t.name);
  return (
    <Page title="Settings">
      <Card>
        <Text style={css.kicker}>Charging</Text>
        <Entry
          icon={BatteryCharging}
          title="Charging Guard"
          detail={
            s.configured && s.isServiceEnabled
              ? "Enabled · Review setup"
              : "Set up monitoring"
          }
          on={() => router.push("/onboarding")}
        />
        <Entry
          icon={SlidersHorizontal}
          title="Charging profiles"
          detail={"Target " + s.targetChargePercent + "% · Save & restore"}
          on={() => router.push("/profiles")}
        />
        <Entry
          icon={Volume2}
          title="Voice & alerts"
          detail="Messages, languages and quiet hours"
          on={() => router.navigate("/voice")}
        />
      </Card>
      <Card>
        <Text style={css.kicker}>Personalize</Text>
        <Entry
          icon={Palette}
          title="Appearance"
          detail={name + " · Motion & haptics"}
          on={() => router.push("/appearance")}
        />
        <Entry
          icon={Wallpaper}
          title="Charging display"
          on={() => router.push("/display")}
        />
        <Entry
          icon={GalleryHorizontalEnd}
          title="Slideshows"
          on={() => router.push("/slideshow")}
        />
        <Entry
          icon={Cloud}
          title="Online services"
          on={() => router.push("/online")}
        />
      </Card>
      <Card>
        <Text style={css.kicker}>Help & information</Text>
        <Entry
          title="Share App"
          icon={QrCode}
          on={() => router.push("/share")}
        />
        <Entry
          icon={Headphones}
          title="Voice diagnostics"
          on={() => router.push("/diagnostics")}
        />
        <Entry
          icon={ShieldCheck}
          title="Permissions & setup check"
          on={() => router.push("/onboarding?step=4")}
        />
        <Entry
          icon={LifeBuoy}
          title="Help & device guides"
          on={() => router.push("/help")}
        />
        <Entry
          icon={LockKeyhole}
          title="Privacy & credits"
          on={() => router.push("/credits")}
        />
        <Entry
          icon={Heart}
          title="About Rizzvolt"
          detail="Meet Vansh & send feedback"
          on={() => router.push("/about")}
        />
      </Card>
    </Page>
  );
}
