CREATE TABLE ai_remark_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  remark_id  INTEGER NOT NULL REFERENCES ai_remarks (id) ON DELETE CASCADE,
  author     TEXT NOT NULL CHECK (author IN ('editor', 'ai')),
  body       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_by TEXT
);
CREATE INDEX ai_remark_messages_remark ON ai_remark_messages (remark_id, id);

INSERT INTO ai_remark_messages (remark_id, author, body, created_at, created_by)
SELECT id, 'editor', note, created_at, created_by FROM ai_remarks ORDER BY id;

INSERT INTO ai_remark_messages (remark_id, author, body, created_at, created_by)
SELECT id, 'ai', ai_reply, updated_at, updated_by FROM ai_remarks WHERE ai_reply <> '' ORDER BY id;

-- Keep the compatibility columns and their messages in sync in the same write,
-- including AI replies written by the Wrangler CLI.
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
