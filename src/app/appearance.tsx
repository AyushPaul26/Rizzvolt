import { Pressable, Text, View } from "react-native";
import { Check, SunMoon } from "lucide-react-native";
import {
  palettes,
  useAppearance,
  setAppearance,
  usePalette,
  themeNames,
} from "../constants/theme";
import { Page, Card, feedback, Toggle, useStyles } from "../components/ui";
export function ThemeList() {
  const selected = useAppearance((t) => t.name),
    palette = usePalette(),
    css = useStyles();
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        rowGap: 10,
      }}
    >
      {themeNames.map((name, i) => {
        const p = palettes[i] ?? palette,
          active = name === selected;
        return (
          <Pressable
            key={name}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => {
              feedback();
              setAppearance({ name });
            }}
            style={{
              backgroundColor: p.panel,
              borderRadius: 21,
              width: palettes[i] ? "48.5%" : "100%",
              padding: 13,
              gap: 12,
              borderWidth: 2,
              borderColor: active ? p.accent : p.line,
            }}
          >
            <View style={css.row}>
              {palettes[i] ? (
                <View style={{ flexDirection: "row" }}>
                  {[p.butter, p.blush, p.accent].map((c) => (
                    <View
                      key={c}
                      style={{
                        backgroundColor: c,
                        borderColor: p.panel,
                        borderWidth: 2,
                        height: 28,
                        width: 28,
                        borderRadius: 16,
                        marginRight: -6,
                      }}
                    />
                  ))}
                </View>
              ) : (
                <SunMoon color={p.accent} size={24} />
              )}
              {active && <Check size={20} color={p.accent} />}
            </View>
            <Text style={{ fontWeight: "700", fontSize: 14, color: p.ink }}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
export default function Appearance() {
  const { haptics, motion } = useAppearance(),
    css = useStyles();
  return (
    <Page title="Appearance">
      <Text style={css.sub}>
        Choose a palette to see it immediately. Your charging wallpaper stays
        the same.
      </Text>
      <ThemeList />
      <Card>
        <Toggle
          label="Touch feedback"
          value={haptics}
          on={(haptics) => setAppearance({ haptics })}
        />
        <Toggle
          label="Interface animations"
          value={motion}
          on={(motion) => setAppearance({ motion })}
        />
        <Text style={css.sub}>
          Android’s reduced motion setting takes priority.
        </Text>
      </Card>
    </Page>
  );
}
