-- RH4T: keep the words of the first column of the comparison table on one line. Follow-up to openai-proof-2026-12-20.sql.
INSERT OR ROLLBACK INTO write_guard (ok)
SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM results WHERE tag = 'RH4T' AND revision = 1 AND instr(statement_tex, '\begin{tabular}{p{3cm}p{5cm}p{5cm}}') > 0);

UPDATE results SET statement_tex = replace(statement_tex, '\begin{tabular}{p{3cm}p{5cm}p{5cm}}', '\begin{tabular}{lp{5cm}p{5cm}}'),
  statement_html_cache = NULL, revision = revision + 1, updated_at = '2026-12-20 13:00:00', updated_by = 'codex'
WHERE tag = 'RH4T';

INSERT INTO revisions (entity, entity_key, revision, operation_id, snapshot_json, author, created_at)
SELECT 'result', CAST(r.id AS TEXT), r.revision, 'openai-proof-table-2026-12-20',
  json_object('tag', r.tag, 'type', r.type, 'title', r.title, 'statement_tex', r.statement_tex, 'section_id', r.section_id, 'position', r.position,
    'listed', r.listed, 'understanding', r.understanding, 'aliases', json((SELECT json_group_array(alias ORDER BY alias) FROM aliases WHERE tag = r.tag))),
  'codex', '2026-12-20 13:00:00'
FROM results r WHERE r.tag = 'RH4T';
