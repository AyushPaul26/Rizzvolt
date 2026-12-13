import { Text, View, StyleSheet, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useMotion } from "../../features/wallpapers/visibility";
import { useEffect } from "react";
import { Atmosphere } from "./Atmosphere";
import { Theme } from "../../features/wallpapers/wallpaperPresets";
import { live } from "../../features/battery/headlessTask";
export function Art({ theme, uri }: { theme: Theme; uri?: string | null }) {
  return (
    <LinearGradient
      colors={[theme.bg, theme.id === "black" ? "#000000" : "#070d17"]}
      style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
    >
      {!uri && theme.id !== "black" && theme.id !== "wave" && (
        <Atmosphere id={theme.id} />
      )}
      {uri && (
        <Image
          source={{ uri }}
          style={[StyleSheet.absoluteFill, { opacity: 0.48 }]}
        />
      )}
    </LinearGradient>
  );
}
export function Gauge({
  theme: t,
  size = 236,
  showStatus = true,
}: {
  theme: Theme;
  size?: number;
  showStatus?: boolean;
}) {
  const sample = live((s) => s.sample),
    n = sample?.level ?? 0;
  const motion = useMotion();
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (!motion) return;
    pulse.value = withRepeat(withTiming(1, { duration: 2300 }), -1, true);
    return () => cancelAnimation(pulse);
  }, [pulse, motion]);
  const glow = useAnimatedStyle(() => ({
    opacity: 0.15 + 0.45 * pulse.value,
    transform: [
      { scale: 1 + pulse.value * 0.06 },
      { rotate: pulse.value * 160 + "deg" },
    ],
  }));
  const drift = useAnimatedStyle(() => ({
    transform: [{ translateX: -65 * pulse.value }],
  }));
  const c = t.color;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, glow]}>
        <Svg viewBox="0 0 240 240" width={size} height={size}>
          <Circle
            cx="120"
            cy="120"
            r="109"
            stroke={c}
            strokeWidth={t.id === "solar" ? 18 : 2}
            strokeDasharray={t.id === "plasma" ? "8 6" : "1 5"}
            fill="none"
          />
          <Circle cx="120" cy="11" r="5" fill={c} />
        </Svg>
      </Animated.View>
      {t.id === "wave" && (
        <View
          style={{
            position: "absolute",
            width: size * 0.81,
            height: size * 0.81,
            borderRadius: size,
            overflow: "hidden",
          }}
        >
          <Animated.View
            style={[
              { position: "absolute", top: 100 - n + "%", marginTop: -9 },
              drift,
            ]}
          >
            <Svg width={size + 100} height={size + 20}>
              <Path
                d={"M0 10 " + "q20 -18 40 0 t40 0 ".repeat(6) + "v400 H0 Z"}
                fill="#13976b"
              />
            </Svg>
          </Animated.View>
        </View>
      )}
      <Svg
        style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
        width={size}
        height={size}
        viewBox="0 0 240 240"
      >
        <Circle
          cx="120"
          cy="120"
          r="99"
          fill="none"
          stroke="#ffffff18"
          strokeWidth="9"
        />
        <Circle
          cx="120"
          cy="120"
          r="99"
          fill="none"
          stroke={c}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={[622.035, 622.035]}
          strokeDashoffset={622.035 * (1 - n / 100)}
          rotation="-90"
          origin="120,120"
        />
      </Svg>
      <Text style={{ color: c, fontSize: size * 0.1 }}>
        {t.id === "matrix" ? "0101" : t.id === "plasma" ? "ϟ" : "⚡︎"}
      </Text>
      <Text
        style={{
          color: "white",
          fontWeight: "700",
          fontFamily: t.id === "matrix" ? "monospace" : undefined,
          fontSize: size * 0.205,
          letterSpacing: -2,
        }}
      >
        {sample ? n : "–"}
        <Text style={{ fontSize: size * 0.095 }}>%</Text>
      </Text>
      <Text
        style={{
          color: c,
          fontSize: size * 0.043,
          letterSpacing: 1.2,
          fontWeight: "700",
        }}
      >
        {!showStatus
          ? ""
          : !sample
            ? "READING"
            : !sample.plug
              ? "UNPLUGGED"
              : n === 100
                ? "FULLY CHARGED"
                : "CONNECTED"}
      </Text>
    </View>
  );
}
