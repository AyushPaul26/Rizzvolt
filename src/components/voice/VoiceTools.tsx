import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { Text, View } from "react-native";
import Slider from "@react-native-community/slider";
import { EngineInfo, speech } from "../../features/speech/ttsService";
import { Choices, useStyles } from "../ui";
import { usePalette } from "../../constants/theme";
export function useEngine() {
  const [info, set] = useState<EngineInfo>(),
    [error, fail] = useState("");
  const refresh = useCallback(
    () =>
      speech
        .inspect()
        .then((v) => {
          set(v);
          fail("");
        })
        .catch(() =>
          fail("Unable to read speech engine. Check Android settings."),
        ),
    [],
  );
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );
  return { info, error, refresh };
}
export function Range({
  label,
  value,
  on,
  min,
  max,
  choices,
  suffix = "",
  step = 1,
}: {
  label: string;
  value: number;
  on: (v: number) => void;
  min: number;
  max: number;
  choices: number[];
  suffix?: string;
  step?: number;
}) {
  const p = usePalette(),
    css = useStyles();
  const [drag, set] = useState<number | null>(null);
  return (
    <View style={{ gap: 8 }}>
      <View style={css.row}>
        <Text style={css.title}>{label}</Text>
        <Text style={[css.title, { color: p.accent }]}>
          {drag ?? value}
          {suffix}
        </Text>
      </View>
      <Slider
        accessibilityLabel={label}
        value={value}
        minimumValue={min}
        maximumValue={max}
        step={step}
        minimumTrackTintColor={p.accent}
        maximumTrackTintColor={p.line}
        thumbTintColor={p.accent}
        style={{ height: 42 }}
        onValueChange={(v) => set(+v.toFixed(1))}
        onSlidingComplete={(v) => {
          set(null);
          on(+v.toFixed(1));
        }}
      />
      <Choices
        items={choices.map((i) => i + suffix)}
        value={value + suffix}
        on={(v) => on(parseFloat(v))}
      />
    </View>
  );
}
