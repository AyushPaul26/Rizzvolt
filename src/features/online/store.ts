import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { disk } from "../../store/useAppStore";
const KEY = "archtin.groq";
const IMAGES = "archtin.openverse";
export const useOnline = create(() => ({
  images: disk.getBoolean(IMAGES) === true,
  dictation: false,
}));
let revision = 0;
export const getKey = () => SecureStore.getItemAsync(KEY);
export async function refreshOnline() {
  const seen = revision;
  try {
    const present = Boolean(await getKey());
    if (seen === revision) useOnline.setState({ dictation: present });
  } catch {
    if (seen === revision) useOnline.setState({ dictation: false });
  }
}
void refreshOnline();
export async function setKey(value: string) {
  const key = value.trim();
  revision++;
  if (!key) await SecureStore.deleteItemAsync(KEY);
  else {
    if (!/^gsk_[a-zA-Z0-9_-]{16,240}$/.test(key))
      throw Error("Expected a Groq API key starting with gsk_.");
    await SecureStore.setItemAsync(KEY, key);
  }
  useOnline.setState({ dictation: !!key });
}
export function setImages(enabled: boolean) {
  disk.set(IMAGES, enabled);
  if (!enabled) clearSearch();
  useOnline.setState({ images: enabled });
}
export function clearSearch() {
  disk.remove("archtin.search");
}
