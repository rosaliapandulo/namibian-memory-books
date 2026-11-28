-- Payment proof uploads for the order tracking page (Cloudflare D1, database "nmb-shop").
-- NOT APPLIED to the live database yet. See docs/cloudflare-d1.md.
-- Timestamps are epoch milliseconds. The file itself lives in R2 (bucket bound as ORDER_PROOFS) under storage_key,
-- a name made by the server; the name the customer's device gave is only kept as a label in file_name.
-- order_ref is the order number (for example NMB-1042). Orders live in Supabase, so there is no foreign key.

CREATE TABLE IF NOT EXISTS order_proofs (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  order_ref    TEXT NOT NULL CHECK (length(order_ref) BETWEEN 3 AND 40),
  created_at   INTEGER NOT NULL,
  file_name    TEXT NOT NULL,
  mime         TEXT NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
  size         INTEGER NOT NULL CHECK (size > 0 AND size <= 8388608),
  storage_key  TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'checked', 'rejected')),
  note         TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS order_proofs_by_order ON order_proofs (order_ref, id);
