-- Apply once to D1 before deploying the asset archive API.
ALTER TABLE book_assets ADD COLUMN archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1));
