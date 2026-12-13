import { NativeModules } from "react-native";
export type Sample = {
  level: number;
  charging: boolean;
  monitor: boolean;
  voltage: number | null;
  etaMs: number | null;
  source: string;
  plug: boolean;
  temp: number | null;
  overlay: boolean;
  free: boolean;
};
export const Guard = NativeModules.Guard as {
  sample(): Promise<Sample>;
  watch(on: boolean): void;
  displayEnabled(enabled: boolean): void;
  launch(): void;
  lock(on: boolean, hide: boolean): void;
  settings(overlay: boolean): Promise<boolean>;
};
