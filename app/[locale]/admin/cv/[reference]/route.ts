import { NextResponse } from 'next/server';
import { authenticated } from '../../../../../lib/auth';
import { cvFile } from '../../../../../lib/application-store';
import { applicationReference, pdfMediaType } from '../../../../../lib/recruitment';

export async function GET(_request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!await authenticated()) return new NextResponse(null, { status: 403, headers });
  const { reference } = await params;
  const file = applicationReference.test(reference) ? await cvFile(reference) : null;
  if (!file) return new NextResponse(null, { status: 404, headers });

  const bytes = new Uint8Array(file.cv);
  const name = encodeURIComponent(file.filename).replace(/['()*]/g, character => '%' + character.charCodeAt(0).toString(16).toUpperCase());
  return new NextResponse(bytes, { headers: {
    ...headers, 'Content-Type': pdfMediaType,
    'Content-Disposition': `attachment; filename="${reference}.pdf"; filename*=UTF-8''${name}`,
    'Content-Security-Policy': 'sandbox',
  } });
}
