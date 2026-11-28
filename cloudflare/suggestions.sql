-- "Suggest something": what customers say is missing (clip art, a template, a layout, a font, a size, anything).
-- Written by the public form, read and triaged by the admin only. Not applied to the live database yet.

CREATE TABLE IF NOT EXISTS suggestions (
  id          TEXT PRIMARY KEY,
  created_at  TEXT NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('clipart', 'template', 'layout', 'font', 'size', 'other')),
  text        TEXT NOT NULL,
  query       TEXT,                                -- what the visitor had typed in a search box
  email       TEXT,                                -- optional, shown to the admin only
  page        TEXT,                                -- page path
  panel       TEXT,                                -- editor tool or panel
  context     TEXT NOT NULL DEFAULT '{}',          -- JSON: template, size, browser family
  status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'seen', 'planned', 'done')),
  note        TEXT
);

CREATE INDEX IF NOT EXISTS suggestions_status_created ON suggestions (status, created_at);
