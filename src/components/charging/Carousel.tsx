import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, StyleSheet, useWindowDimensions, View } from "react-native";
import { disk } from "../../store/useAppStore";
import { getRecentSessions } from "../../database/db";
import {
  asPhoto,
  cursor,
  itemExists,
  useSlides,
} from "../../features/wallpapers/slides";
import {
  firstItem,
  nextItem,
  Playlist,
  transitions,
} from "../../features/wallpapers/sequence";
import { useMotion, useVisible } from "../../features/wallpapers/visibility";
import { Background } from "./Display";

export function Carousel({
  list,
  preview = false,
}: {
  list: Playlist;
  preview?: boolean;
}) {
  const visible = useVisible(),
    motion = useMotion(),
    intensity = useSlides((s) => s.display.motion);
  const { width } = useWindowDimensions();
  const [failed, fail] = useState<string[]>([]);
  const items = useMemo(
    () => list.items.filter((x) => !failed.includes(x) && itemExists(x)),
    [list.items, failed],
  );
  const [{ item, last, session, effect }, set] = useState(() => {
    const previous = cursor(list.id),
      session = preview ? -1 : getRecentSessions(1)[0]?.id;
    const first = preview
      ? items[0]
      : firstItem(
          { ...list, items },
          previous.item,
          session !== undefined && session === previous.session,
        );
    return {
      item: first as string | undefined,
      last: undefined as string | undefined,
      session,
      effect: "Instant" as string,
    };
  });
  const [progress] = useState(() => new Animated.Value(1));
  const [loaded, mark] = useState<string>();
  const wasVisible = useRef(false);
  const advance = useCallback(() => {
    const next = nextItem(items, item, list.shuffle);
    if (!next || next === item) return;
    const effect = motion
      ? list.effect === "Random"
        ? transitions[Math.floor(Math.random() * 6)]
        : list.effect
      : "Instant";
    progress.stopAnimation();
    progress.setValue(effect === "Instant" ? 1 : 0);
    mark(undefined);
    set({
      last: effect === "Instant" ? undefined : item,
      item: next,
      session,
      effect,
    });
  }, [items, item, list.shuffle, list.effect, motion, progress, session]);
  useEffect(() => {
    if (!visible) return;
    if (!preview && item && items.includes(item))
      disk.set("cursor." + list.id, JSON.stringify({ item, session }));
    if (items.length < 2) return;
    const wake = wasVisible.current && list.onWake;
    wasVisible.current = false;
    const timer = setTimeout(advance, wake ? 0 : list.seconds * 1000);
    return () => {
      clearTimeout(timer);
      wasVisible.current = false;
    };
  }, [
    advance,
    visible,
    list.id,
    list.onWake,
    list.seconds,
    preview,
    item,
    items,
    session,
  ]);
  useEffect(() => {
    if (!visible) wasVisible.current = true;
  }, [visible]);
  useEffect(() => {
    if (last && visible && loaded === item) {
      const anim = Animated.timing(progress, {
        toValue: 1,
        duration: motion ? (intensity === "Gentle" ? 720 : 420) : 0,
        useNativeDriver: true,
      });
      anim.start(({ finished }) => {
        if (finished) set((s) => ({ ...s, last: undefined }));
      });
      return () => anim.stop();
    }
  }, [item, last, loaded, motion, progress, intensity, visible]);
  if (!items.length) return <Background id="w0" />;
  const shown = item && items.includes(item) ? item : items[0];
  const opacity =
    effect === "Fade"
      ? progress.interpolate({
          inputRange: [0, 0.45, 1],
          outputRange: [0, 0, 1],
        })
      : progress;
  const offset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [effect === "Left" ? width : -width, 0],
  });
  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [1.12, 1],
  });
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { overflow: "hidden", backgroundColor: "black" },
      ]}
    >
      {last && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              opacity:
                effect === "Fade"
                  ? progress.interpolate({
                      inputRange: [0, 0.45, 1],
                      outputRange: [1, 0, 0],
                    })
                  : 1,
            },
          ]}
        >
          <Background {...asPhoto(last)} />
        </Animated.View>
      )}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: last ? opacity : 1,
            transform:
              effect === "Zoom"
                ? [{ scale }]
                : effect === "Left" || effect === "Right"
                  ? [{ translateX: offset }]
                  : [],
          },
        ]}
      >
        <Background
          key={shown}
          {...asPhoto(shown)}
          onLoad={() => mark(shown)}
          onError={() => {
            progress.setValue(1);
            fail((s) => [...s, shown]);
            set((s) => ({
              ...s,
              last: undefined,
              item: nextItem(
                items.filter((x) => x !== shown),
                undefined,
                false,
              ),
              effect: "Instant",
            }));
          }}
        />
      </Animated.View>
    </View>
  );
}
