import { LayoutRail } from "../components/charging/SceneStyles";
import { View, Text, TextInput, Alert } from "react-native";
import { router } from "expo-router";
import { Page, Card, Button, Toggle, useStyles } from "../components/ui";
import { usePalette } from "../constants/theme";
import { Choices } from "../components/charging/Choices";
import { themes } from "../features/wallpapers/wallpaperPresets";
import {
  activePhoto,
  defaultDisplay,
  editDisplay,
  useSlides,
} from "../features/wallpapers/slides";
import { Background, ChargeBadge } from "../components/charging/Display";
const colors = ["#FFFFFF", "#FFE18C", "#FFBDD6", "#BFFBE5", "#D3C7FF"];
const colorName = (value: string) =>
  ["White", "Honey", "Rose", "Mint", "Lilac"][colors.indexOf(value)];
export default function DisplaySettings() {
  const css = useStyles(),
    c = usePalette(),
    d = useSlides((s) => s.display);
  const preview = () => router.push("/charging-overlay");
  return (
    <Page title="Charging display">
      <LayoutRail value={d.layout} on={(layout) => editDisplay({ layout })} />
      <View
        style={{ overflow: "hidden", padding: 20, gap: 20, borderRadius: 26 }}
      >
        <Background {...activePhoto()} />
        <Text
          style={{
            fontSize: d.nameSize,
            opacity: d.nameOpacity / 100,
            color: d.textColor,
            textAlign: "center",
            fontFamily: d.font,
            textShadowColor: "black",
            textShadowRadius: d.nameGlow ? 10 : 1,
          }}
        >
          {d.greeting || "Your charging screen"}
        </Text>
        <ChargeBadge />
        <Button label="Full-screen preview" on={preview} primary />
      </View>
      <Text style={{ color: c.muted, lineHeight: 20 }}>
        Changes save automatically. Your wallpaper and greeting can appear while
        your phone is locked.
      </Text>
      <Card>
        <Text style={{ color: c.ink, fontSize: 17, fontWeight: "700" }}>
          Name & clock
        </Text>
        <TextInput
          accessibilityLabel="Name or greeting"
          style={[css.input, { color: c.ink, backgroundColor: c.bg }]}
          maxLength={60}
          placeholder="Your name or a short greeting"
          placeholderTextColor={c.muted}
          value={d.greeting}
          onChangeText={(greeting) => editDisplay({ greeting })}
        />
        <Choices
          label="Name size"
          choices={[18, 24, 32, 40]}
          value={d.nameSize}
          on={(nameSize) => editDisplay({ nameSize })}
        />
        <Choices
          label="Name opacity"
          choices={[60, 80, 100]}
          format={(v) => v + "%"}
          value={d.nameOpacity}
          on={(nameOpacity) => editDisplay({ nameOpacity })}
        />
        <Toggle
          label="Name shadow"
          value={d.nameGlow}
          on={(nameGlow) => editDisplay({ nameGlow })}
        />
        <Choices
          label="Time format"
          choices={["System", "12h", "24h"]}
          value={d.clockFormat}
          on={(clockFormat) => editDisplay({ clockFormat })}
        />
        <Choices
          label="Clock position"
          choices={["Top", "Bottom"]}
          value={d.clockPosition}
          on={(clockPosition) => editDisplay({ clockPosition })}
        />
        <Choices
          label="Clock size"
          choices={[44, 54, 64, 74]}
          format={(x) => x + " pt"}
          value={d.clock}
          on={(clock) => editDisplay({ clock })}
        />
        <Choices
          label="Typeface"
          choices={["sans-serif", "serif", "monospace"]}
          format={(x) =>
            x === "sans-serif" ? "Modern" : x === "serif" ? "Classic" : "Mono"
          }
          value={d.font}
          on={(font) => editDisplay({ font })}
        />
        <Choices
          label="Text color"
          choices={colors}
          format={colorName}
          value={d.textColor}
          on={(textColor) => editDisplay({ textColor })}
        />
        <Toggle
          label="Show date"
          value={d.showDate}
          on={(showDate) => editDisplay({ showDate })}
        />
      </Card>
      <Card>
        <Choices
          label="Battery percentage size"
          choices={[18, 22, 28, 34]}
          format={(x) => x + " pt"}
          value={d.percentage}
          on={(percentage) => editDisplay({ percentage })}
        />
        <Choices
          label="Battery ring"
          choices={["Auto", "Off", ...themes.map((t) => t.name)]}
          value={d.ring}
          on={(ring) => editDisplay({ ring })}
        />
        <Text style={{ color: c.muted }}>
          Auto uses the ring of an animated wallpaper. Pick a style to add a
          ring to photos.
        </Text>
        <Choices
          label="Progress & custom ring color"
          choices={colors}
          format={colorName}
          value={d.ringColor}
          on={(ringColor) => editDisplay({ ringColor })}
        />
        <Toggle
          label="Show charging goal"
          value={d.showTarget}
          on={(showTarget) => editDisplay({ showTarget })}
        />
        <Toggle
          label="Show status"
          value={d.showStatus}
          on={(showStatus) => editDisplay({ showStatus })}
        />
        <Toggle
          label="Show temperature"
          value={d.showTemp}
          on={(showTemp) => editDisplay({ showTemp })}
        />
        <Toggle
          label="Show average speed"
          value={d.showSpeed}
          on={(showSpeed) => editDisplay({ showSpeed })}
        />
        <Toggle
          label="Show time to full"
          value={d.showTime}
          on={(showTime) => editDisplay({ showTime })}
        />
        <Text style={{ color: c.muted, lineHeight: 20 }}>
          Speed uses percentage points gained over at least five minutes. Time
          and temperature appear when reported by Android.
        </Text>
      </Card>
      <Card>
        <Choices
          label="Wallpaper brightness"
          choices={[0, 15, 30, 50, 70]}
          value={d.dim}
          format={(x) => 100 - x + "%"}
          on={(dim) => editDisplay({ dim })}
        />
        <Choices
          label="Photo blur"
          choices={[0, 4, 10, 20]}
          format={(x) => (x === 0 ? "Off" : x + " px")}
          value={d.blur}
          on={(blur) => editDisplay({ blur })}
        />
        <Choices
          label="Edge shading"
          choices={[0, 35, 65, 90]}
          value={d.shade}
          format={(x) => x + "%"}
          on={(shade) => editDisplay({ shade })}
        />
        <Choices
          label="Animation"
          choices={["Still", "Gentle", "Lively"]}
          value={d.motion}
          on={(motion) => editDisplay({ motion })}
        />
        <Toggle
          label="Shift content to reduce burn-in"
          value={d.burn}
          on={(burn) => editDisplay({ burn })}
        />
      </Card>
      <Card>
        <Choices
          label="Auto-close after"
          choices={[0, 10, 30, 60, 120, 300]}
          value={d.duration}
          format={(x) => (x === 0 ? "Off" : x < 60 ? x + "s" : x / 60 + " min")}
          on={(duration) => editDisplay({ duration })}
        />
        <Text style={{ color: c.muted }}>
          Your phone’s normal sleep timer still applies. You can always use Back
          to close.
        </Text>
        <Toggle
          label="Swipe up to close"
          value={d.swipe}
          on={(swipe) => editDisplay({ swipe })}
        />
        <Toggle
          label="Double-tap to close"
          value={d.doubleTap}
          on={(doubleTap) => editDisplay({ doubleTap })}
        />
      </Card>
      <Button primary label="Preview changes" on={preview} />
      <Button
        label="Reset display settings"
        on={() =>
          Alert.alert(
            "Restore display defaults?",
            "Your photos and slideshows will stay saved.",
            [
              { text: "Cancel" },
              { text: "Reset", onPress: () => editDisplay(defaultDisplay) },
            ],
          )
        }
      />
      <Button
        label="Done"
        on={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      />
    </Page>
  );
}
