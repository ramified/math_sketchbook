-- Books share the global tag namespace. Their tags use kind = 'section'.
CREATE TABLE parts (
  id               INTEGER PRIMARY KEY,
  tag              TEXT NOT NULL UNIQUE REFERENCES tags (tag),
  title            TEXT NOT NULL,
  short_title      TEXT NOT NULL DEFAULT '',
  description      TEXT NOT NULL DEFAULT '',
  intro_tex        TEXT NOT NULL DEFAULT '',
  intro_html_cache TEXT,
  position         INTEGER NOT NULL,
  revision         INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_by       TEXT
);
ALTER TABLE sections ADD COLUMN part_id INTEGER REFERENCES parts (id); -- chapters only

CREATE TABLE revisions_new (
  id            INTEGER PRIMARY KEY,
  entity        TEXT NOT NULL CHECK (entity IN ('section', 'result', 'proof', 'setting', 'part')),
  entity_key    TEXT NOT NULL,
  revision      INTEGER NOT NULL,
  operation_id  TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,
  author        TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (entity, entity_key, revision)
);
INSERT INTO revisions_new SELECT * FROM revisions;
DROP TABLE revisions;
ALTER TABLE revisions_new RENAME TO revisions;
CREATE INDEX revisions_op ON revisions (operation_id);
