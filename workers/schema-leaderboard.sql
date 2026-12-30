-- D1 Database Schema für Leaderboard Feature
-- Erstelle diese Tabelle mit:
-- wrangler d1 execute bjj-auth-db --file=./workers/schema-leaderboard.sql

CREATE TABLE IF NOT EXISTS leaderboard_consent (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  belt TEXT NOT NULL DEFAULT 'white' CHECK(belt IN ('white', 'blue', 'purple', 'brown', 'black')),
  is_active INTEGER DEFAULT 1,
  consented_at TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_consent_email
  ON leaderboard_consent(user_email);

CREATE INDEX IF NOT EXISTS idx_leaderboard_consent_active
  ON leaderboard_consent(is_active);

CREATE TRIGGER IF NOT EXISTS update_leaderboard_consent_timestamp
AFTER UPDATE ON leaderboard_consent
BEGIN
  UPDATE leaderboard_consent SET updated_at = datetime('now') WHERE id = NEW.id;
END;
