import { openDatabaseSync } from "expo-sqlite";
export const db = openDatabaseSync("voltvision.db");
db.execSync(`CREATE TABLE IF NOT EXISTS charging_sessions(
id INTEGER PRIMARY KEY AUTOINCREMENT,start_timestamp INTEGER NOT NULL,end_timestamp INTEGER,
start_level INTEGER NOT NULL,end_level INTEGER,peak_temp REAL,is_completed INTEGER DEFAULT 0);
CREATE UNIQUE INDEX IF NOT EXISTS active_session ON charging_sessions(is_completed) WHERE is_completed=0;`);
type Row = {
  id: number;
  start_timestamp: number;
  end_timestamp: number | null;
  start_level: number;
  end_level: number | null;
  peak_temp: number | null;
};
export function startChargingSession(level: number, temp: number | null) {
  db.runSync(
    "INSERT OR IGNORE INTO charging_sessions(start_timestamp,start_level,peak_temp) VALUES(?,?,?)",
    Date.now(),
    level,
    temp,
  );
}
export function endChargingSession(level: number) {
  db.runSync(
    "UPDATE charging_sessions SET end_timestamp=?,end_level=?,is_completed=1 WHERE is_completed=0",
    Date.now(),
    level,
  );
}
export function getRecentSessions(limit = 20) {
  return db.getAllSync<Row>(
    "SELECT * FROM charging_sessions ORDER BY id DESC LIMIT ?",
    limit,
  );
}
export function getBatteryStats() {
  return db.getFirstSync<{ count: number; gain: number | null }>(
    "SELECT count(*) count, avg(end_level-start_level) gain FROM charging_sessions WHERE is_completed=1",
  )!;
}
