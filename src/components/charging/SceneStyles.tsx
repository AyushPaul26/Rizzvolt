import { useVisible } from "../../features/wallpapers/visibility";
import { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  Pressable,
  View,
  ScrollView,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Check, Layers } from "lucide-react-native";
import { usePalette } from "../../constants/theme";
import { photo } from "../../features/wallpapers/collection";
import { useSlides } from "../../features/wallpapers/slides";
import { live } from "../../features/battery/headlessTask";

export const layouts = ["Halo", "Stack", "Glass", "Editorial"] as const;
const samples = ["d0", "w23", "d1", "w24"];
export function useClock(enabled = true) {
  const visible = useVisible();
  const [date, set] = useState(() => new Date());
  useEffect(() => {
    if (!visible || !enabled) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      set(new Date());
      timer = setTimeout(tick, 60000 - (Date.now() % 60000));
    };
    timer = setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, [visible, enabled]);
  return date;
}
export function LayoutRail({
  value,
  on,
  compact = false,
}: {
  value: string;
  on: (name: string) => void;
  compact?: boolean;
}) {
  const c = usePalette();
  const d = useSlides((s) => s.display);
  const level = live((s) => s.sample?.level);
  const date = useClock(!compact);
  const time = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{
        gap: compact ? 7 : 12,
        paddingHorizontal: compact ? 14 : 0,
      }}
    >
      {layouts.map((name, i) => {
        const selected = value === name;
        const left = name === "Editorial" || name === "Stack";
        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={name + " layout"}
            key={name}
            onPress={() => on(name)}
            style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}
          >
            {compact ? (
              <View
                style={{
                  flexDirection: "row",
                  gap: 5,
                  alignItems: "center",
                  paddingHorizontal: 15,
                  height: 44,
                  borderRadius: 24,
                  backgroundColor: selected ? "#FFF3DA" : "#120E20CA",
                }}
              >
                {selected && <Check size={14} color="#201825" />}
                <Text
                  style={{
                    fontWeight: "700",
                    color: selected ? "#201825" : "white",
                  }}
                >
                  {name}
                </Text>
              </View>
            ) : (
              <View
                style={{
                  width: 144,
                  height: 248,
                  borderRadius: 26,
                  overflow: "hidden",
                  backgroundColor: "#211631",
                  borderWidth: 2,
                  borderColor: selected ? c.accent : "transparent",
                }}
              >
                <Image
                  style={{ width: "100%", height: "100%" }}
                  source={photo(samples[i])!.thumb}
                />
                <LinearGradient
                  colors={["#100a2255", "transparent", "#10071EDE"]}
                  style={[
                    StyleSheet.absoluteFill,
                    { padding: 12, justifyContent: "space-between" },
                  ]}
                >
                  <View
                    style={{
                      alignItems: left ? "flex-start" : "center",
                      marginTop: 6,
                    }}
                  >
                    {!!d.greeting && (
                      <Text
                        numberOfLines={1}
                        style={{
                          color: "white",
                          fontWeight: "700",
                          fontSize: 11,
                        }}
                      >
                        {d.greeting}
                      </Text>
                    )}
                    <Text
                      style={{
                        color: "white",
                        fontSize: left ? 36 : 32,
                        fontWeight: name === "Glass" ? "300" : "800",
                        fontFamily:
                          name === "Editorial" ? "serif" : "sans-serif",
                        letterSpacing: -1.8,
                        lineHeight: 36,
                        backgroundColor:
                          name === "Glass" ? "#FFFFFF33" : "transparent",
                        borderRadius: 14,
                        paddingHorizontal: name === "Glass" ? 8 : 0,
                      }}
                    >
                      {name === "Stack" ? time.replace(":", "\n") : time}
                    </Text>
                  </View>
                  <View style={{ gap: 6 }}>
                    <Text
                      style={{
                        color: "#ffffffdf",
                        fontSize: 11,
                        fontWeight: "600",
                      }}
                    >
                      {level != null ? level + "%   /   " : ""}3D
                    </Text>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text
                        style={{
                          color: "white",
                          fontWeight: "700",
                          fontSize: 17,
                        }}
                      >
                        {name}
                      </Text>
                      {selected ? (
                        <Check color="#fff" size={17} />
                      ) : (
                        <Layers color="#fff" size={15} />
                      )}
                    </View>
                  </View>
                </LinearGradient>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
