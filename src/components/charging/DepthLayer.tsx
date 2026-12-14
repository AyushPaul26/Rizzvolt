import { useEffect, useState, type ReactNode } from "react";
import {
  Image,
  StyleSheet,
  View,
  Platform,
  UIManager,
  requireNativeComponent,
  type ViewProps,
} from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedSensor,
  useAnimatedStyle,
  useSharedValue,
  SensorType,
  clamp,
  withTiming,
  withRepeat,
  Easing,
  cancelAnimation,
} from "react-native-reanimated";
import { useMotion } from "../../features/wallpapers/visibility";
import { useSlides } from "../../features/wallpapers/slides";
import type { Wallpaper } from "../../features/wallpapers/collection";
import maps from "../../features/wallpapers/depthMaps.json";

const fields: Record<string, string> = maps;
const Mesh =
  Platform.OS === "android" && UIManager.hasViewManagerConfig("RizzSpatial")
    ? Animated.createAnimatedComponent(
        requireNativeComponent<
          ViewProps & { field?: string; leanX?: number; leanY?: number }
        >("RizzSpatial"),
      )
    : null;
const fill = StyleSheet.create({
  image: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
}).image;
type Scene = {
  id: string;
  uri?: string | null;
  photo?: Wallpaper;
  blur: number;
  onLoad?: () => void;
  onError?: () => void;
  children: ReactNode;
};
function Picture({ scene, ready }: { scene: Scene; ready?: () => void }) {
  const { photo, uri, blur, onLoad, onError } = scene;
  const [loaded, setLoaded] = useState(false);
  return uri || photo ? (
    <>
      {!uri && photo && !loaded && !("foreground" in photo) && (
        <Image style={fill} source={photo.thumb} fadeDuration={0} />
      )}
      <Image
        fadeDuration={0}
        style={fill}
        source={uri ? { uri } : photo!.image}
        resizeMode="cover"
        resizeMethod="resize"
        blurRadius={blur}
        onLoad={() => {
          setLoaded(true);
          ready?.();
          onLoad?.();
        }}
        onError={onError}
      />
    </>
  ) : null;
}
export function Spatial(scene: Scene) {
  const motion = useMotion();
  return motion ? (
    <Moving scene={scene} />
  ) : (
    <View style={StyleSheet.absoluteFill}>
      <Picture scene={scene} />
      {scene.children}
    </View>
  );
}
function Moving({ scene }: { scene: Scene }) {
  const { sensor } = useAnimatedSensor(SensorType.GRAVITY, { interval: 40 });
  const lively = useSlides((s) => s.display.motion === "Lively");
  const [ready, setReady] = useState(false);
  const phase = useSharedValue(0);
  useEffect(() => {
    phase.value = withRepeat(
      withTiming(1, {
        duration: lively ? 6200 : 10500,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    );
    return () => cancelAnimation(phase);
  }, [lively, phase]);
  const props = useAnimatedProps(() => ({
    leanX:
      clamp(sensor.value.x * 0.24, -0.78, 0.78) + phase.value * 0.38 - 0.19,
    leanY:
      clamp(sensor.value.z * 0.075, -0.72, 0.72) + phase.value * 0.32 - 0.16,
  }));
  const movement = useAnimatedStyle(() => {
    const power = lively ? 1 : 0.68;
    const x = clamp(sensor.value.x * 0.24, -1, 1) * power;
    const y = clamp(sensor.value.z * 0.085, -1, 1) * power;
    return {
      transform: [
        { perspective: 1100 },
        { scale: 1.065 + phase.value * 0.022 * power },
        { translateX: withTiming(-x * 5, { duration: 140 }) },
        { translateY: withTiming(-y * 4, { duration: 140 }) },
        { rotateY: withTiming(x * 1.65 + "deg", { duration: 140 }) },
        { rotateX: withTiming(y * -1.15 + "deg", { duration: 140 }) },
      ],
    };
  });
  const data = scene.uri ? "focus" : fields[scene.id];
  return (
    <Animated.View style={[StyleSheet.absoluteFill, movement]}>
      {Mesh && data ? (
        <Mesh
          style={StyleSheet.absoluteFill}
          field={ready ? data : undefined}
          animatedProps={props}
        >
          <Picture scene={scene} ready={() => setReady(true)} />
        </Mesh>
      ) : (
        <Picture scene={scene} />
      )}
      {scene.children}
    </Animated.View>
  );
}
export function DepthLayer({ source, blur }: { source: number; blur: number }) {
  const motion = useMotion();
  return motion ? (
    <Foreground source={source} blur={blur} />
  ) : (
    <Image
      source={source}
      blurRadius={blur}
      resizeMethod="resize"
      style={fill}
    />
  );
}
function Foreground({ source, blur }: { source: number; blur: number }) {
  const { sensor } = useAnimatedSensor(SensorType.GRAVITY, { interval: 40 });
  const move = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withTiming(clamp(sensor.value.x * 2, -9, 9), {
          duration: 140,
        }),
      },
      {
        translateY: withTiming(clamp(sensor.value.z, -7, 7), { duration: 140 }),
      },
    ],
  }));
  return (
    <Animated.Image
      source={source}
      blurRadius={blur}
      resizeMethod="resize"
      style={[fill, move]}
    />
  );
}
