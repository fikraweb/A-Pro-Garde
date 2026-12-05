import { localPath, getTranslation, type LocaleProps } from '../../../../lib/locale';
import { NextRequest, NextResponse } from 'next/server';
import { authenticated } from '../../../../lib/auth';
import { statuses } from '../../../../lib/forms';
import { sameOrigin } from '../../../../lib/http';
import { setStatus } from '../../../../lib/store';

export async function POST(request: NextRequest, { params }: LocaleProps) {
  const { locale } = getTranslation((await params).locale);
  const admin = localPath(locale, '/admin');
  if (!sameOrigin(request) || !await authenticated()) return new NextResponse(null, { status: 403 });
  if (Number(request.headers.get('content-length')) > 8192) return new NextResponse(null, { status: 413 });
  const form = await request.formData();
  const status = statuses.find(value => value === form.get('status'));
  const reference = String(form.get('reference') || '');
  if (!status || !/^(APG|MSG)-[A-F0-9]{16}$/.test(reference)) return new NextResponse(null, { status: 400 });
  if (!await setStatus(reference, status)) return new NextResponse(null, { status: 404 });
  return new NextResponse(null, { status: 303, headers: { Location: admin + '?misajour=' + reference + '#' + reference } });
}
