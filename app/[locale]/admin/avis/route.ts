import { NextResponse, type NextRequest } from 'next/server';
import { authenticated } from '../../../../lib/auth';
import { reviewStatuses, updateReviewStatus } from '../../../../lib/client-reviews';
import { readForm, sameOrigin } from '../../../../lib/http';
import { getTranslation, localPath, type LocaleProps } from '../../../../lib/locale';

export async function POST(request: NextRequest, { params }: LocaleProps) {
  if (!sameOrigin(request) || !await authenticated()) return new NextResponse(null, { status: 403 });
  const form = await readForm(request, 2048);
  const id = form?.get('id');
  const status = reviewStatuses.find(value => value === form?.get('status'));
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/.test(id) || !status) return new NextResponse(null, { status: 400 });
  if (!await updateReviewStatus(id, status)) return new NextResponse(null, { status: 404 });
  const { locale } = getTranslation((await params).locale);
  return new NextResponse(null, { status: 303, headers: { Location: localPath(locale, '/admin?onglet=avis&enregistre=1#avis-' + id) } });
}
