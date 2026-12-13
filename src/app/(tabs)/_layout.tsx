import { Tabs } from "expo-router";
import {
  House,
  Images,
  AudioLines,
  ChartColumn,
  Settings2,
} from "lucide-react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useAppearance, usePalette } from "../../constants/theme";
export default function Layout() {
  const p = usePalette(),
    reduced = useReducedMotion(),
    motion = useAppearance((x) => x.motion);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: motion && !reduced ? "fade" : "none",
        tabBarHideOnKeyboard: true,
        tabBarStyle: { backgroundColor: p.panel, borderTopColor: p.line },
        tabBarActiveTintColor: p.accent,
        tabBarInactiveTintColor: p.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      {(
        [
          ["index", "Home", House],
          ["wallpapers", "Gallery", Images],
          ["voice", "Voice", AudioLines],
          ["history", "Insights", ChartColumn],
          ["settings", "Settings", Settings2],
        ] as const
      ).map(([name, title, Icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, focused }) => (
              <Icon color={color} size={22} strokeWidth={focused ? 2.5 : 1.8} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
