import {
  View,
  Text,
  Image,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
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
  onLoad,
  onError,
}: {
  id: string;
  uri?: string | null;
  onLoad?: () => void;
  onError?: () => void;
}) {
  const p = photo(id),
    d = useSlides((s) => s.display);
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: "#1A1019" }]}>
      {uri || p ? (
        <Image
          style={{ width: "100%", height: "100%" }}
          source={uri ? { uri } : p!.image}
          resizeMode="cover"
          resizeMethod="resize"
          blurRadius={d.blur}
          onLoad={onLoad}
          onError={onError}
        />
      ) : (
        <Art theme={themes.find((t) => t.id === id) ?? themes[0]} />
      )}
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
}: {
  id: string;
  uri?: string | null;
  date: Date;
}) {
  const b = live((s) => s.sample),
    target = useAppStore((s) => s.targetChargePercent),
    d = useSlides((s) => s.display);
  const { height, width } = useWindowDimensions();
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
    <View style={{ alignItems: "center", maxWidth: "96%" }}>
      {d.greeting && (
        <Text
          numberOfLines={1}
          style={[text, { fontSize: 18, fontWeight: "600" }]}
        >
          {d.greeting}
        </Text>
      )}
      {d.showDate && (
        <Text style={[text, { fontSize: 16, fontWeight: "600" }]}>
          {date.toLocaleDateString([], {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </Text>
      )}
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[
          text,
          { fontSize: d.clock, fontWeight: "300", letterSpacing: -2 },
        ]}
      >
        {date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12:
            d.clockFormat === "System" ? undefined : d.clockFormat === "12h",
        })}
      </Text>
    </View>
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
      <ChargeBadge />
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
        paddingTop: height < 680 ? 28 : 62,
        paddingBottom: 20,
      }}
    >
      {d.clockPosition === "Top" ? time : badge}
      {ring && height > 610 && (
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
