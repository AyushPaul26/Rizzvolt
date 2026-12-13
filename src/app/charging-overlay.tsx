import { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, StatusBar, BackHandler } from "react-native";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { Background, DisplayFace } from "../components/charging/Display";
import { useSlides } from "../features/wallpapers/slides";
import { useVisible, useMotion } from "../features/wallpapers/visibility";
import { Carousel } from "../components/charging/Carousel";
import { useAppStore } from "../store/useAppStore";
import { Guard } from "../native/oemPermissions";
import { live } from "../features/battery/headlessTask";
export default function Overlay() {
  const { auto } = useLocalSearchParams(),
    s = useAppStore(),
    plug = live((x) => x.sample?.plug);
  const { lists, activeId, display: d } = useSlides();
  const list = lists.find((l) => l.id === activeId);
  const visible = useVisible(),
    motion = useMotion();
  const [date, set] = useState(() => new Date()),
    shift = useSharedValue(0),
    tap = useRef(0),
    y = useRef(0),
    done = useRef(false);
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: shift.value }, { translateY: -shift.value }],
  }));
  const close = useCallback(() => {
    if (done.current) return;
    done.current = true;
    Guard.lock(false, auto === "1");
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [auto]);
  const allowed =
    s.configured && s.isServiceEnabled && s.showOverlayOnLockScreen;
  useEffect(() => {
    if (auto && (!allowed || plug === false)) close();
  }, [plug, allowed, auto, close]);
  useFocusEffect(
    useCallback(() => {
      if (auto && allowed && plug) Guard.lock(true, false);
      const back = BackHandler.addEventListener("hardwareBackPress", () => {
        close();
        return true;
      });
      return () => {
        back.remove();
        Guard.lock(false, false);
      };
    }, [auto, allowed, plug, close]),
  );
  useEffect(() => {
    if (!visible) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = new Date();
      set(now);
      shift.value = withTiming(!d.burn ? 0 : now.getMinutes() % 2 ? 4 : -4, {
        duration: motion ? 1300 : 0,
      });
      timer = setTimeout(tick, 60000 - (now.getTime() % 60000));
    };
    timer = setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, [shift, d.burn, visible, motion]);
  useEffect(() => {
    if (!visible || !d.duration || !auto) return;
    const timer = setTimeout(close, d.duration * 1000);
    return () => clearTimeout(timer);
  }, [auto, close, d.duration, visible]);
  return (
    <View
      style={{ flex: 1, backgroundColor: "black", alignItems: "center" }}
      onStartShouldSetResponder={() => true}
      onResponderGrant={(e) => {
        y.current = e.nativeEvent.pageY;
      }}
      onResponderRelease={(e) => {
        if (
          (d.swipe && y.current - e.nativeEvent.pageY > 55) ||
          (d.doubleTap && Date.now() - tap.current < 320)
        )
          close();
        tap.current = Date.now();
      }}
    >
      <StatusBar hidden />
      {list ? (
        <Carousel key={list.id} list={list} preview={!auto} />
      ) : (
        <Background id={s.activeThemeId} uri={s.customWallpaperUri} />
      )}
      <Animated.View
        pointerEvents="none"
        style={[
          {
            width: "100%",
            flex: 1,
            alignItems: "center",
            paddingBottom: 48,
            paddingTop: 28,
          },
          move,
        ]}
      >
        <DisplayFace
          id={list ? "w0" : s.activeThemeId}
          uri={list ? undefined : s.customWallpaperUri}
          date={date}
        />
        <Text style={{ color: "white", fontSize: 13 }}>
          {d.swipe && d.doubleTap
            ? "Swipe up or double-tap to close"
            : d.swipe
              ? "Swipe up to close"
              : d.doubleTap
                ? "Double-tap to close"
                : "Press Back to close"}
        </Text>
      </Animated.View>
    </View>
  );
}
