-- Private editor annotations. Keep a remark if its proof is deleted.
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
);
CREATE INDEX ai_remarks_target_status ON ai_remarks (target_tag, status);

INSERT INTO ai_remarks (target_tag, field, proof_id, quote, note, created_at, updated_at, created_by, updated_by)
SELECT r.tag, 'proof', p.id, '', p.review_notes, p.updated_at, p.updated_at, p.updated_by, p.updated_by
FROM proofs p JOIN results r ON r.id = p.result_id
WHERE p.review_notes <> '';
