import 'server-only';
import { scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { validSession } from './store';

export const sessionCookie = 'apg_admin';
const derive = promisify(scrypt);

export function adminConfigured() {
  return /^[a-f0-9]{32}:[a-f0-9]{128}$/i.test(process.env.ADMIN_PASSWORD_HASH || '');
}

export async function checkAdminPassword(password: string) {
  if (!adminConfigured() || !password || password.length > 256) return false;
  const [salt, expected] = process.env.ADMIN_PASSWORD_HASH!.split(':');
  const hash = await derive(password, salt, 64) as Buffer;
  return timingSafeEqual(hash, Buffer.from(expected, 'hex'));
}

export async function authenticated() {
  return adminConfigured() && validSession((await cookies()).get(sessionCookie)?.value);
}
