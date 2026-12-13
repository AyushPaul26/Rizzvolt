import { Text, View, Pressable, ScrollView, Image } from "react-native";
import { router } from "expo-router";
import {
  ArrowUpRight,
  ChevronRight,
  AudioLines,
  Settings2,
  ShieldCheck,
  GalleryHorizontalEnd,
} from "lucide-react-native";
import {
  Page,
  Card,
  Entry,
  Toggle,
  useStyles,
  Button,
} from "../../components/ui";
import { useAppStore, update } from "../../store/useAppStore";
import { live, enable } from "../../features/battery/headlessTask";
import { speakAlert, useSpeechLog } from "../../features/speech/ttsService";
import { Background, ChargeBadge } from "../../components/charging/Display";
import { collection, photo } from "../../features/wallpapers/collection";
import { themes } from "../../features/wallpapers/wallpaperPresets";
import { activePhoto, useSlides } from "../../features/wallpapers/slides";
import { usePalette } from "../../constants/theme";
export default function Home() {
  const s = useAppStore(),
    { sample: b, error } = live(),
    p = usePalette(),
    css = useStyles();
  const slides = useSlides((a) => a.activeName),
    speech = useSpeechLog();
  const setup = () => router.push("/onboarding"),
    isOn = s.configured && s.isServiceEnabled;
  const name =
    slides ??
    (s.customWallpaperUri
      ? "My photo"
      : (photo(s.activeThemeId)?.name ??
        themes.find((t) => t.id === s.activeThemeId)?.name));
  return (
    <Page title="My charging screen">
      <Pressable
        accessibilityLabel="Preview charging screen"
        accessibilityRole="button"
        onPress={() => router.push("/charging-overlay")}
        style={{
          borderRadius: 30,
          minHeight: 258,
          overflow: "hidden",
          justifyContent: "space-between",
          padding: 16,
          gap: 38,
        }}
      >
        <Background {...activePhoto()} />
        <View style={css.row}>
          <Text
            numberOfLines={2}
            style={{
              color: "white",
              fontWeight: "700",
              fontSize: 17,
              textShadowColor: "#0009",
              textShadowRadius: 5,
              flexShrink: 1,
            }}
          >
            {name}
          </Text>
          <View
            style={{
              backgroundColor: p.panel,
              flexDirection: "row",
              paddingHorizontal: 12,
              paddingVertical: 9,
              borderRadius: 25,
              gap: 5,
              alignItems: "center",
            }}
          >
            <Text style={{ color: p.ink, fontWeight: "600", fontSize: 13 }}>
              Preview
            </Text>
            <ArrowUpRight size={16} color={p.ink} />
          </View>
        </View>
        <View style={{ gap: 9 }}>
          <ChargeBadge compact />
          <Text
            style={{
              textAlign: "center",
              fontWeight: "600",
              color: "white",
              textShadowRadius: 6,
              textShadowColor: "black",
            }}
          >
            {!b
              ? "Reading battery"
              : !b.plug
                ? "Unplugged"
                : b.level === 100
                  ? "Fully charged"
                  : b.charging
                    ? "Charging"
                    : "Plugged in"}
            {b?.temp != null ? "   ·   " + b.temp + " °C" : ""}
          </Text>
        </View>
      </Pressable>
      <View
        style={{
          backgroundColor: isOn ? p.blush : p.butter,
          borderRadius: 24,
          paddingHorizontal: 18,
          paddingVertical: 12,
          gap: 3,
        }}
      >
        <Toggle
          label="Charging Guard"
          value={isOn}
          on={(v) => (v && !s.configured ? setup() : void enable(v))}
        />
        {!isOn && (
          <Text style={{ color: p.ink, lineHeight: 20, marginBottom: 5 }}>
            Turn on Guard for automatic wallpapers and voice alerts.
          </Text>
        )}
        {isOn && (
          <>
            <Toggle
              label="Show on plug-in & wake"
              value={s.showOverlayOnLockScreen}
              on={(showOverlayOnLockScreen) =>
                update({ showOverlayOnLockScreen })
              }
            />
            {s.showOverlayOnLockScreen && (
              <Text style={{ color: p.ink, lineHeight: 19, marginBottom: 4 }}>
                {b?.overlay
                  ? "Dismiss for now. Your wallpaper returns on the next wake while connected."
                  : "Open Android setup and allow display over other apps for the lock screen."}
              </Text>
            )}
          </>
        )}
        {error && <Text style={{ color: p.ink }}>{error}</Text>}
        {(error || (isOn && s.showOverlayOnLockScreen && !b?.overlay)) && (
          <Button label="Android setup" on={setup} />
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate("/wallpapers")}
        style={css.row}
      >
        <Text style={css.title}>Wallpaper picks</Text>
        <View style={[css.row, { gap: 1 }]}>
          <Text style={{ color: p.accent, fontWeight: "600" }}>
            All {collection.length}
          </Text>
          <ChevronRight size={17} color={p.accent} />
        </View>
      </Pressable>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
      >
        {[4, 20, 11, 24, 5, 22, 15].map((i) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={collection[i].name}
            key={i}
            onPress={() =>
              router.navigate({
                pathname: "/wallpapers",
                params: { pick: collection[i].id },
              })
            }
          >
            <Image
              source={collection[i].thumb}
              style={{ height: 128, width: 91, borderRadius: 18 }}
            />
          </Pressable>
        ))}
      </ScrollView>
      <Card>
        <Text style={css.kicker}>Quick settings</Text>
        <Entry
          icon={AudioLines}
          title={"Target & voice · " + s.targetChargePercent + "%"}
          on={() => router.navigate("/voice")}
        />
        <Entry
          icon={GalleryHorizontalEnd}
          title="Slideshows"
          detail={slides ?? "Build a rotating collection"}
          on={() => router.push("/slideshow")}
        />
        <Entry
          icon={Settings2}
          title="Charging display"
          on={() => router.push("/display")}
        />
        <Entry icon={ShieldCheck} title="Android setup" on={setup} />
        <Button
          primary
          label="Test voice alert"
          on={() => speakAlert("onPlugIn", b?.level ?? 0, true, b?.temp)}
        />
        {!!speech.status && (
          <Text style={css.sub} accessibilityLiveRegion="polite">
            {speech.status}
          </Text>
        )}
      </Card>
    </Page>
  );
}
