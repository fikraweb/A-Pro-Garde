import 'server-only';
import type { NextRequest } from 'next/server';

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin) return request.headers.get('sec-fetch-site') !== 'cross-site';
  try {
    const configured = process.env.SITE_URL;
    const source = new URL(origin);
    return configured ? source.origin === new URL(configured).origin
      : source.origin === request.nextUrl.origin || source.host === request.headers.get('host');
  } catch {
    return false;
  }
}
export async function readJson(request: NextRequest) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json') || !request.body) return null;
  const stream = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  try {
    while (true) {
      const { value, done } = await stream.read();
      if (done) break;
      size += value.byteLength;
      if (size > 32000) { await stream.cancel(); return null; }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode()) as Record<string, unknown> | null;
  } catch {
    return null;
  } finally {
    stream.releaseLock();
  }
}

export async function readForm(request: NextRequest, maxBytes: number) {
  const type = request.headers.get('content-type') || '';
  if (!request.body || !/^(multipart\/form-data|application\/x-www-form-urlencoded)(?:;|$)/i.test(type)) return null;
  if (Number(request.headers.get('content-length')) > maxBytes) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    return await new Response(new Blob(chunks), { headers: { 'content-type': type } }).formData();
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
