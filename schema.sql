PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE IF NOT EXISTS "d1_migrations"(
		id         INTEGER PRIMARY KEY AUTOINCREMENT,
		name       TEXT UNIQUE,
		applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
CREATE TABLE tags (
  tag        TEXT PRIMARY KEY,
  kind       TEXT NOT NULL CHECK (kind IN ('section', 'result')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE aliases (
  alias      TEXT PRIMARY KEY CHECK (alias GLOB '[a-z]*'),
  tag        TEXT NOT NULL REFERENCES tags (tag),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE sections (
  id               INTEGER PRIMARY KEY,
  tag              TEXT NOT NULL UNIQUE REFERENCES tags (tag),
  parent_id        INTEGER REFERENCES sections (id),
  kind             TEXT NOT NULL CHECK (kind IN ('chapter', 'section')),
  title            TEXT NOT NULL,
  intro_tex        TEXT NOT NULL DEFAULT '',
  intro_html_cache TEXT,
  position         INTEGER NOT NULL,
  revision         INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_by       TEXT, appendix INTEGER NOT NULL DEFAULT 0 CHECK (appendix IN (0, 1)), part_id INTEGER REFERENCES parts (id), equation_labels TEXT, equation_labels_tex TEXT,
  CHECK ((kind = 'chapter' AND parent_id IS NULL) OR (kind = 'section' AND parent_id IS NOT NULL))
);
CREATE TABLE proofs (
  id                INTEGER PRIMARY KEY,
  result_id         INTEGER NOT NULL REFERENCES results (id),
  position          INTEGER NOT NULL,
  body_tex          TEXT NOT NULL DEFAULT '',
  body_html_cache   TEXT,
  -- Editorial status (shown as a badge) is separate from origin (generated_by).
  status            TEXT NOT NULL DEFAULT 'polishing' CHECK (status IN ('ai_generated', 'polishing', 'polished')),
  generated_by      TEXT NOT NULL DEFAULT 'human' CHECK (generated_by IN ('gpt', 'claude', 'human')),
  generator_detail  TEXT,            -- free text for now, e.g. model id
  generation_run_id INTEGER,         -- reserved: will reference a future generation_runs table
  reviewed_by       TEXT,
  review_notes      TEXT,
  visibility        TEXT NOT NULL DEFAULT 'published' CHECK (visibility IN ('published', 'draft')),
  revision          INTEGER NOT NULL DEFAULT 1,
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now')),
  created_by        TEXT,
  updated_by        TEXT
, understanding TEXT NOT NULL DEFAULT 'unclear' CHECK (understanding IN ('unclear', 'partial', 'clear')), equation_labels TEXT, equation_labels_tex TEXT);
CREATE TABLE refs (
  id               INTEGER PRIMARY KEY,
  source_result_id INTEGER NOT NULL REFERENCES results (id),
  source_proof_id  INTEGER REFERENCES proofs (id),   -- NULL = reference from the statement
  target_tag       TEXT NOT NULL
);
CREATE TABLE settings (
  key      TEXT PRIMARY KEY,
  value    TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE users (
  email TEXT PRIMARY KEY,
  role  TEXT NOT NULL CHECK (role IN ('editor', 'reviewer', 'admin'))
);
CREATE TABLE reviews (
  id             INTEGER PRIMARY KEY,
  proof_id       INTEGER NOT NULL REFERENCES proofs (id),
  proof_revision INTEGER NOT NULL,
  reviewer       TEXT NOT NULL,
  verdict        TEXT NOT NULL CHECK (verdict IN ('approve', 'request_changes', 'comment')),
  notes          TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE write_guard (
  ok INTEGER NOT NULL CHECK (ok = 1)
);
CREATE TABLE IF NOT EXISTS "results" (
  id                          INTEGER PRIMARY KEY,
  tag                         TEXT NOT NULL UNIQUE REFERENCES tags (tag),
  type                        TEXT NOT NULL CHECK (type IN ('definition', 'lemma', 'proposition', 'theorem',
                                                            'corollary', 'conjecture', 'remark', 'example', 'motivation')),
  title                       TEXT NOT NULL DEFAULT '',
  statement_tex               TEXT NOT NULL DEFAULT '',
  statement_html_cache        TEXT,
  section_id                  INTEGER NOT NULL REFERENCES sections (id),
  position                    INTEGER NOT NULL,
  visibility                  TEXT NOT NULL DEFAULT 'published' CHECK (visibility IN ('published', 'draft')),
  state                       TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active', 'retired')),
  replaced_by_id              INTEGER REFERENCES results (id),
  derived_from_proof_id       INTEGER REFERENCES proofs (id),
  derived_from_proof_revision INTEGER,
  revision                    INTEGER NOT NULL DEFAULT 1,
  created_at                  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at                  TEXT NOT NULL DEFAULT (datetime('now')),
  created_by                  TEXT,
  updated_by                  TEXT,
  listed                      INTEGER NOT NULL DEFAULT 1 CHECK (listed IN (0, 1))
, understanding TEXT NOT NULL DEFAULT 'unclear' CHECK (understanding IN ('unclear', 'partial', 'clear')), equation_labels TEXT, equation_labels_tex TEXT);
CREATE TABLE ai_remarks (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  target_tag TEXT NOT NULL,
  field      TEXT NOT NULL CHECK (field IN ('statement', 'proof', 'intro', 'general')),
  proof_id   INTEGER REFERENCES proofs (id) ON DELETE SET NULL,
  quote      TEXT NOT NULL DEFAULT '',
  start_off  INTEGER,
  end_off    INTEGER,
  note       TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done', 'wontfix', 'closed')),
  ai_reply   TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_by TEXT,
  updated_by TEXT
, parked INTEGER NOT NULL DEFAULT 0 CHECK (parked IN (0, 1)));
CREATE TABLE ai_remark_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  remark_id  INTEGER NOT NULL REFERENCES ai_remarks (id) ON DELETE CASCADE,
  author     TEXT NOT NULL CHECK (author IN ('editor', 'ai')),
  body       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_by TEXT
);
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
CREATE TABLE IF NOT EXISTS "revisions" (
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
CREATE TABLE edit_locks (
  target     TEXT PRIMARY KEY NOT NULL,
  owner      TEXT NOT NULL,
  token      TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE edit_lock_guard (owner TEXT NOT NULL);
CREATE TABLE catalog_version (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL
);
CREATE TABLE book_catalog (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL,
  catalog TEXT NOT NULL
);
DELETE FROM sqlite_sequence;
CREATE INDEX aliases_tag ON aliases (tag);
CREATE INDEX sections_order ON sections (parent_id, position, id);
CREATE INDEX proofs_order ON proofs (result_id, position, id);
CREATE UNIQUE INDEX refs_from_statement ON refs (source_result_id, target_tag) WHERE source_proof_id IS NULL;
CREATE UNIQUE INDEX refs_from_proof ON refs (source_proof_id, target_tag) WHERE source_proof_id IS NOT NULL;
CREATE INDEX refs_target ON refs (target_tag);
CREATE INDEX results_order ON results (section_id, position, id);
CREATE INDEX ai_remarks_target_status ON ai_remarks (target_tag, status);
CREATE INDEX ai_remark_messages_remark ON ai_remark_messages (remark_id, id);
CREATE INDEX revisions_op ON revisions (operation_id);
CREATE INDEX refs_source_target ON refs (source_result_id, target_tag);
CREATE INDEX revisions_numeric_key ON revisions (entity, CAST(entity_key AS INTEGER));
CREATE INDEX revisions_proof_owner ON revisions (json_extract(snapshot_json, '$.result_id')) WHERE entity = 'proof';
CREATE INDEX ai_remarks_parked_status ON ai_remarks (parked, status);
CREATE INDEX ai_remarks_status ON ai_remarks (status);
CREATE INDEX ai_remarks_proof ON ai_remarks (proof_id);
CREATE INDEX reviews_proof ON reviews (proof_id);
CREATE INDEX results_derived_proof ON results (derived_from_proof_id);
CREATE INDEX sections_labelled ON sections (id) WHERE instr(intro_tex, '\label{') > 0;
CREATE INDEX results_labelled ON results (id) WHERE instr(statement_tex, '\label{') > 0;
CREATE INDEX proofs_labelled ON proofs (position, id) WHERE instr(body_tex, '\label{') > 0;
CREATE TRIGGER ai_remark_first_message AFTER INSERT ON ai_remarks
BEGIN
  INSERT INTO ai_remark_messages (remark_id, author, body, created_at, created_by)
  VALUES (NEW.id, 'editor', NEW.note, NEW.created_at, NEW.created_by);
END;
CREATE TRIGGER ai_remark_correct_first_message AFTER UPDATE OF note ON ai_remarks
BEGIN
  UPDATE ai_remark_messages SET body = NEW.note
  WHERE id = (SELECT MIN(id) FROM ai_remark_messages WHERE remark_id = NEW.id);
END;
CREATE TRIGGER ai_remark_append_reply AFTER UPDATE OF ai_reply ON ai_remarks
WHEN NEW.ai_reply <> ''
BEGIN
  INSERT INTO ai_remark_messages (remark_id, author, body, created_at, created_by)
  VALUES (NEW.id, 'ai', NEW.ai_reply, NEW.updated_at, NEW.updated_by);
END;
CREATE TRIGGER reject_locked_edit BEFORE INSERT ON edit_lock_guard
BEGIN
  SELECT RAISE(ABORT, 'edit lock conflict: ' || json_quote(NEW.owner));
END;
CREATE TRIGGER catalog_sections_insert AFTER INSERT ON sections
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_sections_delete AFTER DELETE ON sections
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_sections_update AFTER UPDATE OF
  id, tag, parent_id, kind, title, position, appendix, part_id, intro_tex ON sections
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_results_insert AFTER INSERT ON results
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_results_delete AFTER DELETE ON results
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_results_update AFTER UPDATE OF
  id, tag, type, title, section_id, position, visibility, state, listed, understanding, statement_tex ON results
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_proofs_insert AFTER INSERT ON proofs
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_proofs_delete AFTER DELETE ON proofs
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_proofs_update AFTER UPDATE OF
  id, result_id, position, visibility, body_tex ON proofs
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_parts_insert AFTER INSERT ON parts
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_parts_delete AFTER DELETE ON parts
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER catalog_parts_update AFTER UPDATE OF
  id, tag, title, short_title, description, position ON parts
BEGIN
  UPDATE catalog_version SET version = version + 1 WHERE id = 1;
END;
