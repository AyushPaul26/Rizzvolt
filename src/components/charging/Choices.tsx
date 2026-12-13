import { View, Text, Pressable } from "react-native";
import { usePalette } from "../../constants/theme";
export function Choices<T extends string | number>({
  label,
  choices,
  value,
  on,
  format = String,
}: {
  label: string;
  choices: readonly T[];
  value: T;
  on: (x: T) => void;
  format?: (x: T) => string;
}) {
  const c = usePalette();
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: 16, color: c.ink, fontWeight: "600" }}>
        {label}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
        {choices.map((x) => (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: x === value }}
            key={x}
            onPress={() => on(x)}
            style={{
              borderRadius: 22,
              minHeight: 43,
              justifyContent: "center",
              paddingHorizontal: 14,
              backgroundColor: x === value ? c.ink : c.bg,
            }}
          >
            <Text
              style={{ color: x === value ? c.bg : c.ink, fontWeight: "600" }}
            >
              {format(x)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
