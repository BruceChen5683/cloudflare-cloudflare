CREATE TABLE shipsite_contact_messages (id TEXT PRIMARY KEY NOT NULL, message TEXT NOT NULL CHECK(length(trim(message)) BETWEEN 1 AND 2000), email TEXT CHECK(email IS NULL OR length(email) BETWEEN 1 AND 254), created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX idx_contact_inbox ON shipsite_contact_messages(created_at DESC, id DESC);
