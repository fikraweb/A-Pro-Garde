CREATE TABLE IF NOT EXISTS application_cv_parts (
  reference TEXT NOT NULL REFERENCES applications(reference) ON DELETE CASCADE,
  part INTEGER NOT NULL,
  content TEXT NOT NULL,
  PRIMARY KEY (reference, part)
) STRICT;
