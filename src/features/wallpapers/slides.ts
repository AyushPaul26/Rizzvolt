import { create } from "zustand";
import { File, Paths } from "expo-file-system";
import { disk, update, useAppStore } from "../../store/useAppStore";
import { photo } from "./collection";
import type { Playlist } from "./sequence";

export const defaultDisplay = {
  layout: "Halo",
  clock: 64,
  clockPosition: "Top",
  clockFormat: "System",
  font: "sans-serif",
  percentage: 22,
  ring: "Auto",
  ringColor: "#FFE18C",
  textColor: "#FFFFFF",
  showDate: true,
  showTarget: true,
  showTemp: false,
  showStatus: true,
  showSpeed: false,
  showTime: false,
  greeting: "",
  nameSize: 24,
  nameOpacity: 100,
  nameGlow: true,
  dim: 0,
  blur: 0,
  shade: 65,
  motion: "Gentle",
  duration: 0,
  burn: true,
  swipe: true,
  doubleTap: true,
};
export type DisplayOptions = typeof defaultDisplay;
export type Frame = { scale: number; x: number; y: number };
type State = {
  frames: Record<string, Frame>;
  lists: Playlist[];
  activeId: string | null;
  activeName: string | null;
  favorites: string[];
  imports: string[];
  display: DisplayOptions;
};
const defaults: State = {
  frames: {},
  lists: [],
  activeId: null,
  activeName: null,
  favorites: [],
  imports: [],
  display: defaultDisplay,
};
function read(): State {
  try {
    const saved = JSON.parse(disk.getString("slides") ?? "{}");
    const state = {
      ...defaults,
      ...saved,
      display: { ...defaultDisplay, ...saved.display },
    } as State;
    const old = useAppStore.getState().customWallpaperUri;
    if (old && !state.imports.includes(old)) state.imports.unshift(old);
    return state;
  } catch {
    return defaults;
  }
}
export const useSlides = create<State>(() => read());
useSlides.subscribe((state) => disk.set("slides", JSON.stringify(state)));
export const editDisplay = (patch: Partial<DisplayOptions>) =>
  useSlides.setState((s) => ({ display: { ...s.display, ...patch } }));
export function activate(list?: Playlist) {
  useSlides.setState({
    activeId: list?.id ?? null,
    activeName: list?.name ?? null,
  });
}
export function saveList(list: Playlist, play: boolean) {
  useSlides.setState((s) => ({
    lists: [list, ...s.lists.filter((l) => l.id !== list.id)],
    ...(play || s.activeId === list.id
      ? { activeId: list.id, activeName: list.name }
      : {}),
  }));
}
export function removeList(id: string) {
  useSlides.setState((s) => ({
    lists: s.lists.filter((l) => l.id !== id),
    ...(s.activeId === id ? { activeId: null, activeName: null } : {}),
  }));
  disk.remove("cursor." + id);
}
export function bookmark(id: string) {
  useSlides.setState((s) => ({
    favorites: s.favorites.includes(id)
      ? s.favorites.filter((item) => item !== id)
      : [id, ...s.favorites],
  }));
}
export function remember(uri: string) {
  useSlides.setState((s) => ({
    imports: [uri, ...s.imports.filter((i) => i !== uri)],
  }));
}
export function removeImport(uri: string) {
  if (!useSlides.getState().imports.includes(uri)) return;
  if (useSlides.getState().lists.some((list) => list.items.includes(uri)))
    throw Error("Remove this photo from saved slideshows first.");
  if (useAppStore.getState().customWallpaperUri === uri)
    update({ activeThemeId: "w0", customWallpaperUri: null });
  const f = new File(uri);
  if (f.uri.startsWith(new File(Paths.document, "background-").uri) && f.exists)
    f.delete();
  useSlides.setState((s) => ({
    imports: s.imports.filter((i) => i !== uri),
    favorites: s.favorites.filter((i) => i !== uri),
  }));
}
export function asPhoto(item: string) {
  return photo(item) ? { id: item, uri: undefined } : { id: "w0", uri: item };
}
export function itemExists(item: string) {
  if (photo(item)) return true;
  try {
    return item.startsWith("file://") && new File(item).exists;
  } catch {
    return false;
  }
}
export function cursor(id: string): { item?: string; session?: number } {
  try {
    return JSON.parse(disk.getString("cursor." + id) ?? "{}");
  } catch {
    return {};
  }
}
export function activePhoto() {
  const state = useSlides.getState(),
    list = state.lists.find((l) => l.id === state.activeId);
  if (list) {
    const last = cursor(list.id).item;
    const item =
      last && list.items.includes(last) && itemExists(last)
        ? last
        : list.items.find(itemExists);
    if (item) return asPhoto(item);
  }
  const s = useAppStore.getState();
  return { id: s.activeThemeId, uri: s.customWallpaperUri ?? undefined };
}
