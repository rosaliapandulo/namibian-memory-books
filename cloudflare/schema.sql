-- Shared business data for Namibian Memory Books (Cloudflare D1, database "nmb-shop").
-- Prices are public to read. Coupons and gift cards are checked and changed on the server only.
-- Money is stored as whole cents (N$ 450 = 45000).

CREATE TABLE IF NOT EXISTS settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,                       -- JSON document
  version     INTEGER NOT NULL DEFAULT 1,          -- format version, for migrations
  updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_by  TEXT                                 -- admin who last changed it
);

CREATE TABLE IF NOT EXISTS coupons (
  code        TEXT PRIMARY KEY,                    -- stored upper-case
  kind        TEXT NOT NULL CHECK (kind IN ('percent', 'fixed')),
  value       INTEGER NOT NULL CHECK (value > 0),  -- percent (1-100) or cents
  active      INTEGER NOT NULL DEFAULT 1,
  starts_at   TEXT,
  ends_at     TEXT,
  max_uses    INTEGER,                             -- null = unlimited
  uses        INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS gift_cards (
  code           TEXT PRIMARY KEY,                 -- stored upper-case, e.g. NMB-XXXX-XXXX-XXXX
  initial_cents  INTEGER NOT NULL CHECK (initial_cents > 0),
  balance_cents  INTEGER NOT NULL CHECK (balance_cents >= 0),
  active         INTEGER NOT NULL DEFAULT 1,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  created_by     TEXT
);

-- Every change to a gift-card balance is a row here, so a balance can always be explained.
CREATE TABLE IF NOT EXISTS gift_card_ledger (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  code          TEXT NOT NULL REFERENCES gift_cards(code),
  change_cents  INTEGER NOT NULL,                  -- negative when spent
  order_ref     TEXT,
  note          TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS gift_card_ledger_code ON gift_card_ledger (code);

-- Which coupon was used on which order, so a limited coupon cannot be reused.
CREATE TABLE IF NOT EXISTS coupon_redemptions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  code        TEXT NOT NULL REFERENCES coupons(code),
  order_ref   TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (code, order_ref)
);

-- Published template overrides and removals.
CREATE TABLE IF NOT EXISTS template_catalog (id TEXT PRIMARY KEY, value TEXT NOT NULL);

-- Public editor artwork uploaded by administrators.
CREATE TABLE IF NOT EXISTS book_assets (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, kind TEXT NOT NULL, mime TEXT NOT NULL, data TEXT NOT NULL
);
