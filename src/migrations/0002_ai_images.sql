CREATE TABLE IF NOT EXISTS ai_image_usage (
  usage_day TEXT PRIMARY KEY,
  used_count INTEGER NOT NULL DEFAULT 0,
  model TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS creative_images (
  id TEXT PRIMARY KEY,
  creative_id TEXT NOT NULL REFERENCES creatives(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL DEFAULT 'image/png',
  model TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (creative_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_images_creative_version
  ON creative_images(creative_id, version_number DESC);
