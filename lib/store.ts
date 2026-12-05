import 'server-only';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { statuses, type Fields } from './forms';

export type RequestRow = {
  reference: string; kind: 'devis' | 'contact'; fields: string; services: string;
  status: typeof statuses[number]; created_at: string;
};

let connection: DatabaseSync | undefined;
function db() {
  if (!connection) {
    const path = resolve(/* turbopackIgnore: true */ process.env.APG_DATABASE_PATH || 'data/apg.sqlite');
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    const database = new DatabaseSync(path);
    database.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS requests (
        reference TEXT PRIMARY KEY, idempotency_key TEXT NOT NULL UNIQUE, digest TEXT NOT NULL,
        kind TEXT NOT NULL, fields TEXT NOT NULL, services TEXT NOT NULL, status TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      ) STRICT;
      CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, expires INTEGER NOT NULL) STRICT;
      CREATE TABLE IF NOT EXISTS rate_limits (scope TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL) STRICT;
    `);
    connection = database;
  }
  return connection;
}

const hash = (input: string) => createHash('sha256').update(input).digest('hex');
export function saveRequest(kind: RequestRow['kind'], idempotencyKey: string, fields: Fields, services: string[]) {
  const payload = JSON.stringify(fields);
  const selected = JSON.stringify(services);
  const digest = hash(JSON.stringify([kind, payload, selected]));
  const reference = (kind === 'devis' ? 'APG-' : 'MSG-') + randomBytes(8).toString('hex').toUpperCase();
  const storage = db();
  const created = storage.prepare(`
    INSERT INTO requests (reference, idempotency_key, digest, kind, fields, services, status)
    VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(idempotency_key) DO NOTHING
  `).run(reference, idempotencyKey, digest, kind, payload, selected, statuses[0]);
  if (created.changes) return { reference, created: true };
  const existing = storage.prepare('SELECT reference, digest FROM requests WHERE idempotency_key = ?').get(idempotencyKey);
  if (!existing || existing.digest !== digest) return null;
  return { reference: String(existing.reference), created: false };
}
export function requests() {
  return db().prepare('SELECT reference, kind, fields, services, status, created_at FROM requests ORDER BY created_at DESC').all() as unknown as RequestRow[];
}
export function setStatus(reference: string, status: string) {
  return db().prepare("UPDATE requests SET status = ? WHERE reference = ?").run(status, reference).changes;
}
export function openSession() {
  const token = randomBytes(32).toString('base64url');
  const now = Date.now();
  db().prepare('DELETE FROM sessions WHERE expires <= ?').run(now);
  db().prepare('INSERT INTO sessions VALUES (?, ?)').run(hash(token), now + 8 * 60 * 60 * 1000);
  return token;
}
export function validSession(token?: string) {
  return Boolean(token && /^[a-zA-Z0-9_-]{43}$/.test(token) && db().prepare('SELECT 1 FROM sessions WHERE token_hash = ? AND expires > ?').get(hash(token), Date.now()));
}
export function closeSession(token?: string) {
  if (token) db().prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(token));
}
export function acceptAttempt(scope: string, maximum: number, windowMs: number) {
  const now = Date.now();
  const row = db().prepare(`
    INSERT INTO rate_limits VALUES (?, 1, ?)
    ON CONFLICT(scope) DO UPDATE SET
      count = CASE WHEN expires <= ? THEN 1 ELSE min(count + 1, ?) END,
      expires = CASE WHEN expires <= ? THEN excluded.expires ELSE expires END
    RETURNING count
  `).get(scope, now + windowMs, now, maximum + 1, now);
  return Number(row?.count) <= maximum;
}
