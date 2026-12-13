export const transitions = [
  "Fade",
  "Dissolve",
  "Left",
  "Right",
  "Zoom",
  "Instant",
  "Random",
] as const;
export type Transition = (typeof transitions)[number];
export type Playlist = {
  id: string;
  name: string;
  items: string[];
  seconds: number;
  effect: Transition;
  shuffle: boolean;
  randomStart: boolean;
  onWake: boolean;
  resume: boolean;
};
export const createPlaylist = (id: string): Playlist => ({
  id,
  name: "",
  items: [],
  seconds: 30,
  effect: "Dissolve",
  shuffle: false,
  randomStart: false,
  onWake: false,
  resume: true,
});
export function reorder<T>(items: T[], from: number, to: number) {
  const out = [...items];
  if (from >= 0 && from < items.length)
    out.splice(
      Math.max(0, Math.min(items.length - 1, to)),
      0,
      ...out.splice(from, 1),
    );
  return out;
}
export function nextItem(
  items: string[],
  current: string | undefined,
  shuffle: boolean,
  random = Math.random,
) {
  if (items.length < 2) return items[0];
  if (shuffle) {
    const pool = items.filter((i) => i !== current);
    return pool[Math.floor(random() * pool.length)];
  }
  return items[((current ? items.indexOf(current) : -1) + 1) % items.length];
}
export function firstItem(
  list: Playlist,
  current: string | undefined,
  sameSession: boolean,
  random = Math.random,
) {
  if (!sameSession && list.randomStart)
    return nextItem(list.items, undefined, true, random);
  if (sameSession && list.onWake)
    return nextItem(list.items, current, list.shuffle, random);
  if ((sameSession || list.resume) && current && list.items.includes(current))
    return current;
  return list.items[0];
}
export function intervalValid(value: number) {
  return Number.isInteger(value) && value >= 5 && value <= 86400;
}
