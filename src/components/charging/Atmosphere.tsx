import { useMotion } from "../../features/wallpapers/visibility";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  cancelAnimation,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import Svg, {
  Path,
  Circle,
  Defs,
  RadialGradient,
  Stop,
  Text as Glyph,
} from "react-native-svg";

export function Atmosphere({ id }: { id: string }) {
  const motionEnabled = useMotion();
  const phase = useSharedValue(0);
  useEffect(() => {
    if (!motionEnabled) return;
    phase.value = withRepeat(
      withTiming(1, {
        duration: id === "plasma" ? 1200 : 9000,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    );
    return () => cancelAnimation(phase);
  }, [phase, id, motionEnabled]);
  const motion = useAnimatedStyle(() => ({
    opacity: 0.38 + phase.value * 0.42,
    transform: [
      { translateY: phase.value * 50 - 25 },
      { translateX: id === "solar" ? phase.value * 56 - 28 : 0 },
    ],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, motion]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 600"
        preserveAspectRatio="xMidYMid slice"
      >
        {id === "solar" ? (
          <>
            <Defs>
              <RadialGradient id="sun">
                <Stop offset="0" stopColor="#ffd35b" />
                <Stop offset="1" stopColor="#fa4216" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx={320} cy={116} r={275} fill="url(#sun)" />
            <Circle cx={0} cy={470} r={216} fill="url(#sun)" />
          </>
        ) : id === "matrix" ? (
          Array.from({ length: 16 }, (_, x) =>
            Array.from({ length: 18 }, (_, y) => (
              <Glyph
                key={x + "-" + y}
                x={x * 24}
                y={y * 40 - (x % 4) * 11}
                fontFamily="monospace"
                fontSize={12}
                opacity={0.09 + ((y + x) % 6) * 0.048}
                fill="#65ff72"
              >
                {(x * 11 + y * 17 + x * y) % 10}
              </Glyph>
            )),
          )
        ) : id === "plasma" ? (
          <>
            <Path
              d="M-15 388L48 306L31 310L70 247L48 262L114 146 M390 170L300 316L329 300L263 458L288 422L243 520"
              stroke="#bc7fff"
              strokeWidth="6"
              opacity={0.32}
              fill="none"
            />
            <Path
              d="M-15 388L48 306L31 310L70 247L48 262L114 146 M390 170L300 316L329 300L263 458L288 422L243 520"
              stroke="#e7cdff"
              strokeWidth="1.5"
              fill="none"
            />
          </>
        ) : (
          Array.from({ length: 42 }, (_, i) => (
            <Circle
              key={i}
              cx={(i * 73) % 360}
              cy={(i * 173) % 600}
              r={1 + (i % 3)}
              fill="#5dfdd8"
              opacity={0.12 + (i % 5) * 0.09}
            />
          ))
        )}
      </Svg>
    </Animated.View>
  );
}
