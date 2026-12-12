CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  object_key TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  content_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  revoked_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_messages_expiry ON messages (expires_at);
