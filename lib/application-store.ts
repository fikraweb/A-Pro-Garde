import 'server-only';
import { database } from './store';
import { createHash } from 'node:crypto';

export type ApplicationFields = { name: string; email: string; phone: string; role: string; message: string };
type Application = ApplicationFields & { reference: string; filename: string; status: string; created_at: string };

export async function saveApplication(fields: ApplicationFields, filename: string, cv: Uint8Array) {
  const digest = createHash('sha256').update(JSON.stringify(fields)).update(cv).digest('hex');
  const reference = 'CV-' + digest.slice(0, 16).toUpperCase();
  const storage = database();
  const insert = `INSERT INTO applications (reference, name, email, phone, role, message, filename, cv)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(reference) DO NOTHING`;
  const metadata = [reference, fields.name, fields.email, fields.phone, fields.role, fields.message, filename];
  const inlineLimit = 1024 * 1024;
  if (cv.byteLength <= inlineLimit) {
    await storage.run(insert, ...metadata, cv);
  } else {
    // Keep each record below D1's row limit and save metadata and parts atomically.
    const chunkSize = 512 * 1024;
    const bytes = Buffer.from(cv.buffer, cv.byteOffset, cv.byteLength);
    const parts = Array.from({ length: Math.ceil(bytes.length / chunkSize) }, (_, index) => ({
      sql: 'INSERT INTO application_cv_parts VALUES (?, ?, ?) ON CONFLICT(reference, part) DO NOTHING',
      values: [reference, index, bytes.subarray(index * chunkSize, (index + 1) * chunkSize).toString('base64')],
    }));
    await storage.batch([{ sql: insert, values: [...metadata, new Uint8Array(0)] }, ...parts]);
  }
  return reference;
}

export async function listApplications() {
  return database().all<Application>(`SELECT reference, name, email, phone, role, message, filename, status, created_at
    FROM applications ORDER BY created_at DESC`);
}

export async function applicationExists(reference: string) {
  return Boolean(await database().get('SELECT 1 FROM applications WHERE reference = ?', reference));
}

export async function cvFile(reference: string) {
  const storage = database();
  const file = await storage.get<{ filename: string; cv: Uint8Array | ArrayBuffer | number[] }>(
    'SELECT filename, cv FROM applications WHERE reference = ?', reference);
  if (!file) return null;
  const cv = new Uint8Array(file.cv);
  if (cv.length) return { filename: file.filename, cv };
  const parts = await storage.all<{ content: string }>(
    'SELECT content FROM application_cv_parts WHERE reference = ? ORDER BY part', reference);
  if (!parts.length) return null;
  return { filename: file.filename, cv: Buffer.concat(parts.map(({ content }) => Buffer.from(content, 'base64'))) };
}

export async function updateApplicationStatus(reference: string, status: string) {
  return database().run('UPDATE applications SET status = ? WHERE reference = ?', status, reference);
}
