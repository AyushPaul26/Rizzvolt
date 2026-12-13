export function isQuiet(
  hour: number,
  start: number,
  end: number,
  day = 0,
  days = [0, 1, 2, 3, 4, 5, 6],
) {
  const overnight = start > end;
  const startDay = overnight && hour < end ? (day + 6) % 7 : day;
  return (
    days.includes(startDay) &&
    (start === end ||
      (overnight ? hour >= start || hour < end : hour >= start && hour < end))
  );
}
export function renderPhrase(
  text: string,
  fields: Record<string, string | number>,
) {
  return text
    .replace(/\{(level|target|time|name|temperature|duration)\}/g, (_, key) =>
      String(fields[key] ?? "unavailable"),
    )
    .trim();
}
