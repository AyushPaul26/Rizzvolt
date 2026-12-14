import Animated, { FadeIn } from "react-native-reanimated";
import { useMotion } from "../../features/wallpapers/visibility";
import { useState } from "react";
import { DepthLayer, Spatial } from "./DepthLayer";
import { View, Text, StyleSheet, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Zap, Target } from "lucide-react-native";
import { live } from "../../features/battery/headlessTask";
import { useAppStore } from "../../store/useAppStore";
import { photo } from "../../features/wallpapers/collection";
import { themes } from "../../features/wallpapers/wallpaperPresets";
import { useSlides } from "../../features/wallpapers/slides";
import { Gauge, Art } from "./Gauge";
import { getRecentSessions } from "../../database/db";
export function Background({
  id,
  uri,
  frame,
  onLoad,
  onError,
}: {
  id: string;
  uri?: string | null;
  frame?: import("../../features/wallpapers/slides").Frame;
  onLoad?: () => void;
  onError?: () => void;
}) {
  const saved = useSlides((s) => s.frames[uri ?? id]);
  const crop = frame ?? saved;
  const [box, setBox] = useState({ width: 0, height: 0 });
  const p = photo(id),
    d = useSlides((s) => s.display);
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { overflow: "hidden", backgroundColor: "#1A1019" },
      ]}
    >
      <View
        onLayout={(e) => setBox(e.nativeEvent.layout)}
        style={[
          StyleSheet.absoluteFill,
          crop && {
            transform: [
              { translateX: crop.x * box.width },
              { translateY: crop.y * box.height },
              { scale: crop.scale },
            ],
          },
        ]}
      >
        <Spatial
          key={(uri ?? id) + ":" + d.blur}
          id={id}
          uri={uri}
          onLoad={onLoad}
          onError={onError}
          photo={p}
          blur={d.blur}
        >
          {!uri && !p && (
            <Art theme={themes.find((t) => t.id === id) ?? themes[0]} />
          )}
          {!uri && p && "foreground" in p && (
            <DepthLayer source={p.foreground as number} blur={d.blur} />
          )}
        </Spatial>
      </View>
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: "black", opacity: d.dim / 100 },
        ]}
      />
      <LinearGradient
        colors={["#100610", "transparent", "transparent", "#100610"]}
        locations={[0, 0.36, 0.5, 1]}
        style={[StyleSheet.absoluteFill, { opacity: d.shade / 100 }]}
      />
    </View>
  );
}
export function ChargeBadge({ compact = false }: { compact?: boolean }) {
  const sample = live((s) => s.sample),
    target = useAppStore((s) => s.targetChargePercent),
    d = useSlides((s) => s.display);
  const show = compact || d.showTarget;
  return (
    <View
      style={{
        alignItems: "center",
        alignSelf: "center",
        backgroundColor: "#211723E6",
        borderRadius: 28,
        paddingHorizontal: compact ? 16 : 20,
        paddingVertical: compact ? 10 : 14,
        gap: 9,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
        <Zap size={compact ? 16 : 22} fill={d.ringColor} color={d.ringColor} />
        <Text
          style={{
            color: d.textColor,
            fontSize: compact ? 17 : d.percentage,
            fontWeight: "700",
          }}
        >
          {sample?.level ?? "–"}%
        </Text>
        {show && (
          <>
            <View
              style={{
                width: 1,
                height: 18,
                backgroundColor: "#ffffff60",
                marginHorizontal: 3,
              }}
            />
            <Target size={16} color={d.ringColor} />
            <Text
              style={{ color: d.textColor, fontSize: 14, fontWeight: "600" }}
            >
              Target {target}%
            </Text>
          </>
        )}
      </View>
      <View
        style={{
          width: compact ? 166 : 190,
          height: 5,
          borderRadius: 4,
          backgroundColor: "#FFFFFF42",
        }}
      >
        <View
          style={{
            width: (sample?.level ?? 0) + "%",
            height: 5,
            borderRadius: 4,
            backgroundColor: d.ringColor,
          }}
        />
        {show && (
          <View
            style={{
              position: "absolute",
              left: target + "%",
              marginLeft: -1,
              width: 2,
              height: 11,
              top: -3,
              backgroundColor: "white",
              borderRadius: 2,
            }}
          />
        )}
      </View>
    </View>
  );
}
export function DisplayFace({
  id,
  uri,
  date,
  layout,
  preview = false,
}: {
  id: string;
  uri?: string | null;
  date: Date;
  layout?: string;
  preview?: boolean;
}) {
  const b = live((s) => s.sample),
    target = useAppStore((s) => s.targetChargePercent),
    d = useSlides((s) => s.display);
  const { height, width } = useWindowDimensions();
  const motion = useMotion();
  const style = layout ?? d.layout,
    small = height < (preview ? 770 : 620),
    stack = style === "Stack",
    editorial = style === "Editorial",
    glass = style === "Glass",
    side = editorial || stack;
  const clock = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: d.clockFormat === "System" ? undefined : d.clockFormat === "12h",
  });
  const period = stack ? clock.match(/\s*([AP]M)$/i)?.[1] : undefined;
  const size = small
    ? Math.min(d.clock, stack ? 38 : 48)
    : stack
      ? Math.min(d.clock, 72)
      : editorial
        ? d.clock
        : d.clock * 1.16;
  const theme = !uri ? themes.find((th) => th.id === id) : undefined;
  const ring =
    d.ring === "Auto"
      ? theme
      : d.ring === "Off"
        ? undefined
        : {
            ...(themes.find((th) => th.name === d.ring) ?? themes[0]),
            color: d.ringColor,
          };
  const text = {
    color: d.textColor,
    fontFamily: d.font,
    textShadowRadius: 6,
    textShadowColor: "#000",
  };
  const time = (
    <Animated.View
      key={style}
      entering={motion ? FadeIn.duration(300) : undefined}
      style={{
        alignItems: side ? "flex-start" : "center",
        alignSelf: side ? "flex-start" : "center",
        marginLeft: side ? 24 : 0,
        maxWidth: side ? "86%" : "94%",
        ...(glass
          ? {
              backgroundColor: "#1c162c61",
              borderWidth: 1,
              borderColor: "#ffffff55",
              borderRadius: 34,
              paddingHorizontal: 24,
              paddingVertical: small ? 7 : 16,
            }
          : {}),
      }}
    >
      {d.greeting && (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[
            text,
            {
              fontSize: small ? Math.min(22, d.nameSize) : d.nameSize,
              opacity: d.nameOpacity / 100,
              textShadowRadius: d.nameGlow ? 10 : 1,
              letterSpacing: 1,
              fontWeight: "600",
            },
          ]}
        >
          {d.greeting}
        </Text>
      )}
      {d.showDate && (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[
            text,
            {
              fontSize: editorial ? 13 : 15,
              fontWeight: "600",
              letterSpacing: editorial ? 1.6 : 0.3,
              textTransform: editorial ? "uppercase" : "none",
            },
          ]}
        >
          {date.toLocaleDateString([], {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </Text>
      )}
      <Text
        adjustsFontSizeToFit
        numberOfLines={stack ? 2 : 1}
        style={[
          text,
          {
            fontSize: size,
            fontWeight: glass ? "300" : editorial ? "500" : "800",
            fontFamily: editorial ? "serif" : d.font,
            letterSpacing: -2,
            lineHeight: size * 1.08,
            fontVariant: ["tabular-nums"],
          },
        ]}
      >
        {stack
          ? clock.replace(/\s*[AP]M$/i, "").replace(/(\d)\D(?=\d)/, "$1\n")
          : clock}
      </Text>
      {period && (
        <Text
          style={[text, { fontSize: 14, fontWeight: "700", letterSpacing: 2 }]}
        >
          {period}
        </Text>
      )}
    </Animated.View>
  );
  const details: string[] = [];
  if (d.showTemp && b?.temp != null) details.push(b.temp + " °C");
  if (d.showTime && b?.plug && b.etaMs != null && b.etaMs > 0)
    details.push("~" + Math.ceil(b.etaMs / 60000) + " min to full");
  if (d.showSpeed && b?.plug) {
    const session = getRecentSessions(1)[0];
    if (session && !session.end_timestamp) {
      const min = (date.getTime() - session.start_timestamp) / 60000;
      if (min >= 5 && b.level >= session.start_level)
        details.push(
          (((b.level - session.start_level) * 60) / min).toFixed(1) +
            " points/hr",
        );
    }
  }
  const status = !b?.plug
    ? "Unplugged"
    : b.level === 100
      ? "Fully charged"
      : d.showTarget
        ? target > b.level
          ? target - b.level + "% to your goal"
          : target === b.level
            ? "Goal reached"
            : "Above your goal"
        : "Connected to power";
  const badge = (
    <View style={{ alignItems: "center", gap: 10 }}>
      {d.showStatus && (
        <Text style={[text, { fontSize: 15, fontWeight: "700" }]}>
          {status}
        </Text>
      )}
      <ChargeBadge compact={preview && small} />
      {!!details.length && <Text style={text}>{details.join("  ·  ")}</Text>}
    </View>
  );
  return (
    <View
      style={{
        flex: 1,
        width: "100%",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: preview ? 80 : height < 680 ? 28 : 62,
        paddingBottom: preview ? 8 : 20,
      }}
    >
      {d.clockPosition === "Top" ? time : badge}
      {ring && height > (preview ? 850 : 610) && !stack && (
        <Gauge
          theme={ring}
          size={Math.min(202, height * 0.22, width * 0.56)}
          showStatus={d.showStatus}
        />
      )}
      {d.clockPosition === "Top" ? badge : time}
    </View>
  );
}
