-- Phone-to-desktop photo upload relay (Cloudflare D1, database "nmb-shop").
-- NOT APPLIED to the live database yet. See docs/cloudflare-d1.md.
-- Timestamps are epoch milliseconds. Photo bytes go to R2 when a bucket is bound (r2_key set, data NULL);
-- until R2 exists they are kept in the data column, limited to 8 MB.

CREATE TABLE IF NOT EXISTS phone_upload_sessions (
  code        TEXT PRIMARY KEY CHECK (length(code) = 8),
  created_at  INTEGER NOT NULL,
  expires_at  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS phone_upload_photos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  code        TEXT NOT NULL REFERENCES phone_upload_sessions(code) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  mime        TEXT NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes  INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 8388608),
  r2_key      TEXT,
  data        BLOB CHECK (data IS NULL OR length(data) <= 8388608),
  created_at  INTEGER NOT NULL,
  CHECK (r2_key IS NOT NULL OR data IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS phone_upload_photos_by_code ON phone_upload_photos (code, id);
CREATE INDEX IF NOT EXISTS phone_upload_photos_by_age ON phone_upload_photos (created_at);
