-- Placeholder for Steinberg notes. Run on an empty database after applying the migrations.

INSERT INTO settings (key, value) VALUES
('book_title', 'Generalized Steinberg varieties'),
('macros', '\newcommand{\N}{\mathbb{N}}
\newcommand{\Z}{\mathbb{Z}}
\newcommand{\Q}{\mathbb{Q}}
\newcommand{\R}{\mathbb{R}}
\newcommand{\C}{\mathbb{C}}
\renewcommand{\le}{\leqslant}
\renewcommand{\leq}{\leqslant}
\renewcommand{\ge}{\geqslant}
\renewcommand{\geq}{\geqslant}');

INSERT INTO tags (tag, kind) VALUES ('2AB2', 'section');

INSERT INTO sections (tag, parent_id, kind, title, position) VALUES
('2AB2', NULL, 'chapter', 'Chapter 1 (placeholder)', 1);
