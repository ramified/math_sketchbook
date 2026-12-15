CREATE TABLE edit_locks (
  target     TEXT PRIMARY KEY NOT NULL,
  owner      TEXT NOT NULL,
  token      TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

-- A conflicting save inserts its lock owner's name here. The trigger aborts
-- the save batch and reports the owner observed inside that transaction.
CREATE TABLE edit_lock_guard (owner TEXT NOT NULL);
CREATE TRIGGER reject_locked_edit BEFORE INSERT ON edit_lock_guard
BEGIN
  SELECT RAISE(ABORT, 'edit lock conflict: ' || json_quote(NEW.owner));
END;
