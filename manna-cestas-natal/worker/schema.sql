CREATE TABLE IF NOT EXISTS youtube_messages (
 id TEXT PRIMARY KEY,
 token_hash TEXT NOT NULL UNIQUE,
 youtube_video_id TEXT NOT NULL UNIQUE,
 display_name TEXT NOT NULL,
 note TEXT NOT NULL DEFAULT '',
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_youtube_messages_expiry ON youtube_messages(expires_at);
CREATE INDEX IF NOT EXISTS idx_youtube_messages_revoked ON youtube_messages(revoked_at);
