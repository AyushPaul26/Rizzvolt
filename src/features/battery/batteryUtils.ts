export const initial = {
  plug: false,
  full: false,
  target: false,
  hot: false,
  low: false,
  interrupted: false,
  charging: false,
};
export function transition(
  old: typeof initial,
  plug: boolean,
  level: number,
  temp: number | null,
  threshold: number,
  lowPercent = 20,
  highTemp = 45,
  charging = true,
) {
  const full = plug && level === 100,
    target = plug && level >= threshold,
    hot = plug && temp !== null && temp >= highTemp,
    low = !plug && level <= lowPercent;
  const interrupted =
    plug &&
    old.plug &&
    old.charging &&
    !charging &&
    level < 100 &&
    !old.interrupted;
  const event =
    plug !== old.plug
      ? plug
        ? "onPlugIn"
        : "onUnplug"
      : full && !old.full
        ? "onFullCharge"
        : hot && !old.hot
          ? "onHighTemp"
          : target && !old.target
            ? "onTargetReached"
            : interrupted
              ? "onInterrupted"
              : low && !old.low
                ? "onLow"
                : null;
  return {
    event,
    next: {
      plug,
      charging: plug && charging,
      full: plug && (old.full || full),
      target: plug && (old.target || target),
      hot: plug && (old.hot || hot),
      low: !plug && (low || old.low),
      interrupted: plug && (old.interrupted || interrupted),
    },
  } as const;
}
