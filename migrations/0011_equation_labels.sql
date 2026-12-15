-- Cache extracted labels with the exact TeX they came from. Readers fill missing or stale entries.
ALTER TABLE results ADD COLUMN equation_labels TEXT;
ALTER TABLE results ADD COLUMN equation_labels_tex TEXT;
ALTER TABLE proofs ADD COLUMN equation_labels TEXT;
ALTER TABLE proofs ADD COLUMN equation_labels_tex TEXT;
ALTER TABLE sections ADD COLUMN equation_labels TEXT;
ALTER TABLE sections ADD COLUMN equation_labels_tex TEXT;
