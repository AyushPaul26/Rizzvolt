import { useColorScheme } from "react-native";
import { create } from "zustand";
import { disk } from "../store/useAppStore";
function palette(
  name: string,
  bg: string,
  ink: string,
  accent: string,
  butter: string,
  blush: string,
  muted: string,
  panel: string,
  line: string,
  dark = false,
) {
  return { name, bg, ink, accent, butter, blush, muted, panel, line, dark };
}
export const palettes = [
  palette(
    "Butter Bloom",
    "#FFF9F3",
    "#392332",
    "#933956",
    "#FFE497",
    "#FBE0E6",
    "#755E69",
    "#FFFFFF",
    "#F0E4DF",
  ),
  palette(
    "Strawberry Milk",
    "#FFF4F6",
    "#452338",
    "#A22550",
    "#FFB8CE",
    "#FAE1EA",
    "#785466",
    "#FFFCFD",
    "#F1D9E0",
  ),
  palette(
    "Lavender Dream",
    "#F9F7FF",
    "#312747",
    "#6C419C",
    "#DFCCFF",
    "#EDE6FB",
    "#6A5A7E",
    "#FFFFFF",
    "#E7DFF1",
  ),
  palette(
    "Matcha Garden",
    "#F6FAF2",
    "#243B2D",
    "#386544",
    "#CCE8AC",
    "#E3EFDB",
    "#566E58",
    "#FFFFFF",
    "#DDEBD9",
  ),
  palette(
    "Peach Sunset",
    "#FFF6F0",
    "#49291E",
    "#923C22",
    "#FFC598",
    "#FFE3D2",
    "#805742",
    "#FFFEFC",
    "#F2DDCB",
  ),
  palette(
    "Ocean Breeze",
    "#F0FAFC",
    "#183544",
    "#176087",
    "#ACE8EE",
    "#DDEFFC",
    "#466777",
    "#FFFFFF",
    "#D3E7EB",
  ),
  palette(
    "Midnight Rose",
    "#1A121D",
    "#FFF3F8",
    "#FFB5D3",
    "#773451",
    "#402738",
    "#D3B9C9",
    "#291D2B",
    "#4F374A",
    true,
  ),
  palette(
    "AMOLED Black",
    "#000000",
    "#FFF9F3",
    "#FFE497",
    "#58421B",
    "#292526",
    "#CDC8C5",
    "#101010",
    "#282424",
    true,
  ),
];
export type Palette = (typeof palettes)[number];
export const { butter, blush, bg, ink, accent, muted, panel, line } =
  palettes[0];
export const themeNames = [...palettes.map((x) => x.name), "Follow System"];
const preference = disk.getString("archtin.palette");
export const useAppearance = create(() => ({
  name:
    preference && themeNames.includes(preference) ? preference : themeNames[0],
  haptics: disk.getBoolean("archtin.haptics") ?? true,
  motion: disk.getBoolean("archtin.motion") ?? true,
}));
export function setAppearance(
  options: Partial<ReturnType<typeof useAppearance.getState>>,
) {
  if (options.name) disk.set("archtin.palette", options.name);
  if (options.haptics != null) disk.set("archtin.haptics", options.haptics);
  if (options.motion != null) disk.set("archtin.motion", options.motion);
  useAppearance.setState(options);
}
export function usePalette() {
  const name = useAppearance((s) => s.name),
    scheme = useColorScheme();
  return (
    palettes.find((x) => x.name === name) ?? palettes[scheme === "dark" ? 6 : 0]
  );
}
