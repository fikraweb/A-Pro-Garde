import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { saveApplication } from '../../../lib/application-store';
import { localPath } from '../../../lib/locale';
import { readForm, sameOrigin } from '../../../lib/http';
import { applicationRoles, maxCvSize, pdfMediaType } from '../../../lib/recruitment';
import { acceptAttempt } from '../../../lib/store';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  const locale = request.nextUrl.searchParams.get('lang') === 'ar' ? 'ar' : 'fr';
  const recruitment = localPath(locale, '/recrutement');
  const redirect = (query: string) => new NextResponse(null, {
    status: 303, headers: { Location: recruitment + query + '#candidature', 'Cache-Control': 'no-store' },
  });
  const form = await readForm(request, maxCvSize + 16_384);
  if (!form) return redirect('?erreur=fichier');

  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === 'string' ? value.trim() : '';
  };
  const fields = { name: text('name'), email: text('email'), phone: text('phone'), role: text('role'), message: text('message') };
  if (!fields.name || fields.name.length > 120 || fields.email.length > 180 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) ||
      (fields.phone && !/^\+?[0-9٠-٩۰-۹ ().-]{6,39}$/.test(fields.phone)) ||
      !applicationRoles.some(([value]) => value === fields.role) || fields.message.length > 2500 ||
      form.get('consent') !== 'on') return redirect('?erreur=champs');

  const file = form.get('cv');
  if (!(file instanceof File) || !/\.pdf$/i.test(file.name) ||
      (file.type && file.type !== pdfMediaType && file.type !== 'application/octet-stream') ||
      file.size < 8 || file.size > maxCvSize) return redirect('?erreur=fichier');
  const cv = new Uint8Array(await file.arrayBuffer());
  if (new TextDecoder().decode(cv.subarray(0, 5)) !== '%PDF-') return redirect('?erreur=fichier');

  try {
    const ip = request.headers.get('cf-connecting-ip');
    if (ip) {
      const key = createHash('sha256').update(ip).digest('hex');
      if (!await acceptAttempt('recruitment-' + key, 12, 3600_000)) return redirect('?erreur=limite');
    }
    const filename = file.name.split(/[\\/]/).pop()?.replace(/[\x00-\x1f\x7f]/g, '').slice(0, 140) || 'CV.pdf';
    const reference = await saveApplication(fields, filename, cv);
    return redirect('?merci=' + reference);
  } catch (error) {
    console.error('Stockage des candidatures indisponible', error);
    return redirect('?erreur=service');
  }
}
