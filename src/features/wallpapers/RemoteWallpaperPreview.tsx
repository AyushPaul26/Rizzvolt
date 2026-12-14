import { useState, type ReactNode } from "react";
import { Image, Pressable, Text } from "react-native";
import { failPreviewAttempt, newPreviewAttempt } from "./remotePreview";

export function RemoteWallpaperPreview({
  thumb,
  full,
  label,
  ink,
  panel,
  onPreview,
  children,
}: {
  thumb: string;
  full: string;
  label: string;
  ink: string;
  panel: string;
  onPreview: () => void;
  children: ReactNode;
}) {
  const [attempt, setAttempt] = useState(newPreviewAttempt);

  if (attempt.stage === "unavailable") {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Retry: ${label}`}
        onPress={() => setAttempt(newPreviewAttempt())}
        style={{
          width: "100%",
          aspectRatio: 0.66,
          borderRadius: 18,
          backgroundColor: panel,
          justifyContent: "center",
          alignItems: "center",
          gap: 6,
          padding: 8,
        }}
      >
        <Text style={{ color: ink, textAlign: "center" }}>
          Preview unavailable
        </Text>
        <Text style={{ color: ink, fontWeight: "700" }}>Retry</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPreview}
    >
      <Image
        key={attempt.stage}
        resizeMethod="resize"
        onError={() =>
          setAttempt((current) =>
            failPreviewAttempt(current, attempt, thumb !== full),
          )
        }
        source={{ uri: attempt.stage === "full" ? full : thumb }}
        style={{ width: "100%", aspectRatio: 0.66, borderRadius: 18 }}
      />
      {children}
    </Pressable>
  );
}
