import type { ReactNode } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Switch,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, usePathname } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft, ChevronRight, type LucideIcon } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Mark } from "./Mark";
import {
  type Palette,
  palettes,
  usePalette,
  useAppearance,
} from "../../constants/theme";

function styles({ ink, muted, bg, line, panel, accent }: Palette) {
  return StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },
    title: {
      color: ink,
      fontSize: 17,
      fontWeight: "600",
      flexShrink: 1,
      letterSpacing: -0.35,
    },
    sub: { color: muted, fontSize: 14, lineHeight: 21 },
    input: {
      color: ink,
      backgroundColor: bg,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 13,
      fontSize: 16,
      borderWidth: 1,
      borderColor: line,
      minHeight: 48,
    },
    card: {
      padding: 18,
      borderRadius: 24,
      backgroundColor: panel,
      borderWidth: 1,
      borderColor: line,
      gap: 12,
      overflow: "hidden",
    },
    kicker: {
      fontSize: 12,
      letterSpacing: 1.6,
      color: accent,
      fontWeight: "700",
      textTransform: "uppercase",
    },
  });
}
const all = palettes.map(styles);
export const css = all[0];
export function useStyles() {
  return all[palettes.indexOf(usePalette())] ?? css;
}
export function feedback() {
  if (useAppearance.getState().haptics)
    void Haptics.selectionAsync().catch(() => {});
}
export function Page({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const p = usePalette(),
    s = useStyles(),
    path = usePathname();
  const back = ![
    "/",
    "/wallpapers",
    "/voice",
    "/history",
    "/settings",
  ].includes(path);
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ backgroundColor: p.bg, flex: 1 }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          alignSelf: "center",
          width: "100%",
          maxWidth: 680,
          paddingHorizontal: 18,
          paddingTop: 14,
          paddingBottom: back ? 88 : 48,
          gap: 16,
        }}
      >
        <View style={[s.row, { justifyContent: "flex-start", gap: 9 }]}>
          {back && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/")
              }
              style={{
                minWidth: 48,
                minHeight: 48,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 24,
                backgroundColor: p.panel,
              }}
            >
              <ArrowLeft size={21} color={p.ink} />
            </Pressable>
          )}
          <Mark size={35} />
          <Text
            style={{
              color: p.ink,
              fontWeight: "700",
              fontSize: 20,
              letterSpacing: -0.7,
            }}
          >
            Rizzvolt
          </Text>
        </View>
        <Text
          accessibilityRole="header"
          style={{
            fontFamily: "serif",
            fontSize: 32,
            fontWeight: "700",
            letterSpacing: -0.8,
            color: p.ink,
          }}
        >
          {title}
        </Text>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export function Card({ children }: { children: ReactNode }) {
  const s = useStyles(),
    reduce = useReducedMotion(),
    motion = useAppearance((a) => a.motion);
  return (
    <Animated.View
      entering={motion && !reduce ? FadeInDown.duration(230) : undefined}
      style={s.card}
    >
      {children}
    </Animated.View>
  );
}
export function Button({
  label,
  on,
  primary = false,
  disabled = false,
  hint,
}: {
  label: string;
  on: () => void;
  primary?: boolean;
  disabled?: boolean;
  hint?: string;
}) {
  const p = usePalette(),
    reduce = useReducedMotion(),
    motion = useAppearance((a) => a.motion);
  const scale = useSharedValue(1),
    shine = useSharedValue(-100),
    width = useSharedValue(0);
  const frame = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const reflection = useAnimatedStyle(() => ({
    transform: [{ translateX: shine.value }, { rotate: "18deg" }],
  }));
  return (
    <Animated.View style={[{ flexShrink: 1 }, frame]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={hint ?? label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => {
          feedback();
          on();
        }}
        onLayout={(e) => {
          width.set(e.nativeEvent.layout.width);
        }}
        onPressIn={() => {
          if (motion && !reduce) {
            scale.set(withTiming(0.97, { duration: 90 }));
            if (primary) {
              shine.set(-100);
              shine.set(withTiming(width.value + 100, { duration: 560 }));
            }
          }
        }}
        onPressOut={() => {
          scale.set(withTiming(1, { duration: 120 }));
        }}
        style={({ pressed }) => ({
          paddingHorizontal: 15,
          paddingVertical: 13,
          minHeight: 48,
          minWidth: 48,
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden",
          backgroundColor: primary ? p.butter : p.blush,
          borderRadius: 24,
          opacity: disabled ? 0.5 : pressed ? 0.82 : 1,
        })}
      >
        {primary && motion && !reduce && (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                left: 0,
                width: 75,
                top: -25,
                bottom: -25,
              },
              reflection,
            ]}
          >
            <LinearGradient
              colors={["#ffffff00", "#ffffff65", "#ffffff00"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{ flex: 1 }}
            />
          </Animated.View>
        )}
        <Text
          style={{
            fontWeight: "700",
            textAlign: "center",
            color: p.ink,
            fontSize: 15,
          }}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
export function Toggle({
  label,
  value,
  on,
}: {
  label: string;
  value: boolean;
  on: (v: boolean) => void;
}) {
  const p = usePalette(),
    s = useStyles();
  return (
    <View style={[s.row, { minHeight: 44 }]}>
      <Text style={s.title}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        thumbColor={value ? p.panel : "#FAF7F8"}
        trackColor={{ true: p.accent, false: p.dark ? "#736B71" : "#BCB3B9" }}
        value={value}
        onValueChange={(v) => {
          feedback();
          on(v);
        }}
      />
    </View>
  );
}
export function Step({
  label,
  value,
  on,
}: {
  label: string;
  value: string;
  on: (d: number) => void;
}) {
  const s = useStyles();
  return (
    <View style={[s.row, { flexWrap: "wrap" }]}>
      <Text style={[s.title, { flexGrow: 1 }]}>{label}</Text>
      <View style={s.row}>
        <Button hint={"Decrease " + label} label="−" on={() => on(-1)} />
        <Text style={s.title} accessibilityLiveRegion="polite">
          {value}
        </Text>
        <Button hint={"Increase " + label} label="+" on={() => on(1)} />
      </View>
    </View>
  );
}
export function Entry({
  icon: Icon,
  title,
  detail,
  on,
}: {
  icon: LucideIcon;
  title: string;
  detail?: string;
  on: () => void;
}) {
  const p = usePalette(),
    s = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        feedback();
        on();
      }}
      style={({ pressed }) => [
        s.row,
        { minHeight: 52, opacity: pressed ? 0.63 : 1 },
      ]}
    >
      <View style={{ backgroundColor: p.blush, padding: 10, borderRadius: 15 }}>
        <Icon size={21} color={p.ink} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={s.title}>{title}</Text>
        {detail && <Text style={s.sub}>{detail}</Text>}
      </View>
      <ChevronRight color={p.muted} size={18} />
    </Pressable>
  );
}
export function Choices({
  items,
  value,
  on,
}: {
  items: string[];
  value: string;
  on: (item: string) => void;
}) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {items.map((item) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: item === value }}
          style={{
            backgroundColor: item === value ? p.butter : p.bg,
            borderColor: item === value ? p.accent : p.line,
            borderWidth: 1,
            borderRadius: 23,
            minHeight: 46,
            paddingHorizontal: 14,
            paddingVertical: 10,
            justifyContent: "center",
          }}
          key={item}
          onPress={() => {
            feedback();
            on(item);
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "600", color: p.ink }}>
            {item}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
