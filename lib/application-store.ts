import 'server-only';
import { database } from './store';
import { createHash } from 'node:crypto';

export type ApplicationFields = { name: string; email: string; phone: string; role: string; message: string };
type Application = ApplicationFields & { reference: string; filename: string; status: string; created_at: string };

export async function saveApplication(fields: ApplicationFields, filename: string, cv: Uint8Array) {
  const digest = createHash('sha256').update(JSON.stringify(fields)).update(cv).digest('hex');
  const reference = 'CV-' + digest.slice(0, 16).toUpperCase();
  await database().run(`INSERT INTO applications (reference, name, email, phone, role, message, filename, cv)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(reference) DO NOTHING`,
    reference, fields.name, fields.email, fields.phone, fields.role, fields.message, filename, cv);
  return reference;
}

export async function listApplications() {
  return database().all<Application>(`SELECT reference, name, email, phone, role, message, filename, status, created_at
    FROM applications ORDER BY created_at DESC`);
}

export async function cvFile(reference: string) {
  return database().get<{ filename: string; cv: Uint8Array | ArrayBuffer | number[] }>(
    'SELECT filename, cv FROM applications WHERE reference = ?', reference);
}

export async function updateApplicationStatus(reference: string, status: string) {
  return database().run('UPDATE applications SET status = ? WHERE reference = ?', status, reference);
}
