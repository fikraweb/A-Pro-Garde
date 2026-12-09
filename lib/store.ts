import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import type { D1Database } from '@cloudflare/workers-types';
import { schema } from './db-schema';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { statuses, type Fields } from './forms';

export type RequestRow = {
  reference: string; kind: 'devis' | 'contact'; fields: string; services: string;
  status: typeof statuses[number]; created_at: string;
};

let connection: DatabaseSync | undefined;
function localDb() {
  if (!connection) {
    const path = resolve(/* turbopackIgnore: true */ process.env.APG_DATABASE_PATH || 'data/apg.sqlite');
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    const sqlite = process.getBuiltinModule('node:sqlite');
    if (!sqlite) throw new Error('SQLite requires the Node runtime.');
    const database = new sqlite.DatabaseSync(path);
    database.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      ${schema}
    `);
    connection = database;
  }
  return connection;
}

type Value = string | number | Uint8Array;
type Statement = { sql: string; values: Value[] };
export function database() {
  if (process.env.APG_STORAGE === 'd1') {
    const { env } = getCloudflareContext();
    const binding = (env as { APG_DB?: D1Database }).APG_DB;
    if (!binding) throw new Error('Missing APG_DB D1 binding.');
    return {
      batch: async (statements: Statement[]) => {
        await binding.batch(statements.map(({ sql, values }) => binding.prepare(sql).bind(...values)));
      },
      run: async (sql: string, ...values: Value[]) => (await binding.prepare(sql).bind(...values.map(value => value instanceof Uint8Array ? Array.from(value) : value)).run()).meta.changes,
      get: <T>(sql: string, ...values: Value[]) => binding.prepare(sql).bind(...values.map(value => value instanceof Uint8Array ? Array.from(value) : value)).first<T>(),
      all: async <T>(sql: string, ...values: Value[]) => (await binding.prepare(sql).bind(...values.map(value => value instanceof Uint8Array ? Array.from(value) : value)).all<T>()).results,
    };
  }
  const sqlite = localDb();
  return {
    batch: async (statements: Statement[]) => {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        for (const { sql, values } of statements) sqlite.prepare(sql).run(...values);
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    run: async (sql: string, ...values: Value[]) => sqlite.prepare(sql).run(...values).changes,
    get: async <T>(sql: string, ...values: Value[]) => (sqlite.prepare(sql).get(...values) as T | undefined) ?? null,
    all: async <T>(sql: string, ...values: Value[]) => sqlite.prepare(sql).all(...values) as T[],
  };
}

const hash = (input: string) => createHash('sha256').update(input).digest('hex');
export async function saveRequest(kind: RequestRow['kind'], idempotencyKey: string, fields: Fields, services: string[]) {
  const payload = JSON.stringify(fields);
  const selected = JSON.stringify(services);
  const digest = hash(JSON.stringify([kind, payload, selected]));
  const reference = (kind === 'devis' ? 'APG-' : 'MSG-') + randomBytes(8).toString('hex').toUpperCase();
  const storage = database();
  const created = await storage.run(`
    INSERT INTO requests (reference, idempotency_key, digest, kind, fields, services, status)
    VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(idempotency_key) DO NOTHING
  `, reference, idempotencyKey, digest, kind, payload, selected, statuses[0]);
  if (created) return { reference, created: true };
  const existing = await storage.get<{ reference: string; digest: string }>('SELECT reference, digest FROM requests WHERE idempotency_key = ?', idempotencyKey);
  if (!existing || existing.digest !== digest) return null;
  return { reference: String(existing.reference), created: false };
}
export async function requests() {
  return database().all<RequestRow>('SELECT reference, kind, fields, services, status, created_at FROM requests ORDER BY created_at DESC');
}
export async function setStatus(reference: string, status: string) {
  return database().run('UPDATE requests SET status = ? WHERE reference = ?', status, reference);
}
export async function openSession() {
  const token = randomBytes(32).toString('base64url');
  const now = Date.now();
  const storage = database();
  await storage.run('DELETE FROM sessions WHERE expires <= ?', now);
  await storage.run('INSERT INTO sessions VALUES (?, ?)', hash(token), now + 8 * 60 * 60 * 1000);
  return token;
}
export async function validSession(token?: string) {
  return Boolean(token && /^[a-zA-Z0-9_-]{43}$/.test(token) && await database().get('SELECT 1 FROM sessions WHERE token_hash = ? AND expires > ?', hash(token), Date.now()));
}
export async function closeSession(token?: string) {
  if (token) await database().run('DELETE FROM sessions WHERE token_hash = ?', hash(token));
}
export async function acceptAttempt(scope: string, maximum: number, windowMs: number) {
  const now = Date.now();
  const row = await database().get<{ count: number }>(`
    INSERT INTO rate_limits VALUES (?, 1, ?)
    ON CONFLICT(scope) DO UPDATE SET
      count = CASE WHEN expires <= ? THEN 1 ELSE min(count + 1, ?) END,
      expires = CASE WHEN expires <= ? THEN excluded.expires ELSE expires END
    RETURNING count
  `, scope, now + windowMs, now, maximum + 1, now);
  return Number(row?.count) <= maximum;
}
