import { Text, View, Alert } from "react-native";
import { useFocusEffect } from "expo-router";
import { useCallback, useReducer } from "react";
import { Page, Card, useStyles, Button } from "../../components/ui";
import { db, getRecentSessions, getBatteryStats } from "../../database/db";
import { live } from "../../features/battery/headlessTask";
import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
async function exportLog() {
  try {
    const rows = getRecentSessions(-1);
    const csv = [
      "start_utc,end_utc,start_percent,end_percent,peak_celsius",
      ...rows.map((r) =>
        [
          new Date(r.start_timestamp).toISOString(),
          r.end_timestamp ? new Date(r.end_timestamp).toISOString() : "",
          r.start_level,
          r.end_level ?? "",
          r.peak_temp ?? "",
        ].join(","),
      ),
    ].join("\n");
    const file = new File(Paths.cache, "rizzvolt-history.csv");
    file.write(csv);
    await shareAsync(file.uri, { mimeType: "text/csv" });
  } catch {
    Alert.alert("Could not share your history.");
  }
}
export default function History() {
  const css = useStyles();
  const summary = db.getFirstSync<{ today: number; week: number }>(
    `SELECT count(*) week,coalesce(sum(date(end_timestamp/1000,'unixepoch','localtime')=date('now','localtime')),0) today FROM charging_sessions WHERE is_completed=1 AND end_timestamp >= 1000*strftime('%s','now','-7 days')`,
  )!;
  const [, reload] = useReducer((n) => n + 1, 0);
  useFocusEffect(
    useCallback(() => {
      reload();
    }, []),
  );
  const b = live((s) => s.sample),
    stats = getBatteryStats(),
    rows = getRecentSessions();
  return (
    <Page title="Battery insights">
      <Card>
        <Text style={css.title}>
          {b?.level ?? "?"}% ? {b?.source ?? "Reading source"}
        </Text>
        <Text style={css.sub}>
          Temperature {b?.temp != null ? b.temp + " ?C" : "Unavailable"}
          {"\n"}Voltage{" "}
          {b?.voltage != null ? b.voltage.toFixed(2) + " V" : "Unavailable"}
          {"\n"}Estimated time to full{" "}
          {b?.plug && b.etaMs
            ? Math.ceil(b.etaMs / 60000) + " min"
            : "Unavailable"}
        </Text>
      </Card>
      <Card>
        <Text style={css.title}>Completed charges</Text>
        <Text style={css.sub}>
          Today {summary.today} ? Last 7 days {summary.week}
        </Text>
        <Button
          disabled={!rows.length}
          label="Share history as CSV"
          on={exportLog}
        />
      </Card>
      <Card>
        <Text style={css.title}>
          {stats.count} completed {stats.count === 1 ? "session" : "sessions"}
        </Text>
        <Text style={css.sub}>
          Average gain{" "}
          {stats.gain == null
            ? "—"
            : stats.gain.toFixed(1) + " percentage points"}
        </Text>
        <Text style={css.sub}>
          Keep your phone cool while charging. Guard records observed sessions
          only. It cannot stop charging or measure battery capacity.
        </Text>
      </Card>
      {!rows.length && (
        <Text style={css.sub}>
          Start Guard and connect your charger to log a session.
        </Text>
      )}
      {rows.map((r) => {
        const min = Math.max(
            0,
            Math.round(
              ((r.end_timestamp ?? r.start_timestamp) - r.start_timestamp) /
                60000,
            ),
          ),
          end = r.end_level ?? b?.level;
        return (
          <View key={r.id} style={css.card}>
            <Text style={css.sub}>
              {new Date(r.start_timestamp).toLocaleString()}
            </Text>
            <Text style={css.title}>
              {r.start_level}% → {end ?? "–"}% ·{" "}
              {r.end_timestamp ? min + " min" : "In progress"}
            </Text>
            <Text style={css.sub}>
              Peak {r.peak_temp ?? "–"} °C{" "}
              {min >= 5 && end != null
                ? "  ·  " +
                  (((end - r.start_level) * 60) / min).toFixed(1) +
                  " points/hr"
                : ""}
            </Text>
          </View>
        );
      })}
      {!!stats.count && (
        <Button
          label="Clear completed sessions"
          on={() =>
            Alert.alert("Delete completed history?", undefined, [
              { text: "Cancel" },
              {
                text: "Delete",
                onPress: () => {
                  db.runSync(
                    "DELETE FROM charging_sessions WHERE is_completed=1",
                  );
                  reload();
                },
              },
            ])
          }
        />
      )}
    </Page>
  );
}
