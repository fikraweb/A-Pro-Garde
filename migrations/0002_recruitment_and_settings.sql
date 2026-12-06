CREATE TABLE IF NOT EXISTS applications (
  reference TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  role TEXT NOT NULL,
  message TEXT NOT NULL,
  filename TEXT NOT NULL,
  cv BLOB NOT NULL,
  status TEXT NOT NULL DEFAULT 'nouveau',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
) STRICT;
CREATE INDEX IF NOT EXISTS applications_created_at ON applications (created_at DESC);
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  fields TEXT NOT NULL
) STRICT;
