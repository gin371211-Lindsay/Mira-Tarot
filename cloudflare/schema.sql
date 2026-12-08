CREATE TABLE IF NOT EXISTS tarot_usage (
  month TEXT PRIMARY KEY,
  revision INTEGER NOT NULL,
  state TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tarot_request_rate (
  client TEXT PRIMARY KEY,
  minute INTEGER NOT NULL,
  count INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tarot_request_rate_minute ON tarot_request_rate (minute);
CREATE TABLE IF NOT EXISTS tarot_events (
  day TEXT NOT NULL,
  event TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (day, event)
);
CREATE TABLE IF NOT EXISTS tarot_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
INSERT OR IGNORE INTO tarot_settings (key, value) VALUES ('paused', '1');
