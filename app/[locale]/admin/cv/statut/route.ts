import { NextResponse, type NextRequest } from 'next/server';
import { authenticated } from '../../../../../lib/auth';
import { updateApplicationStatus } from '../../../../../lib/application-store';
import { readForm, sameOrigin } from '../../../../../lib/http';
import { getTranslation, localPath, type LocaleProps } from '../../../../../lib/locale';
import { applicationReference, applicationStatuses } from '../../../../../lib/recruitment';

export async function POST(request: NextRequest, { params }: LocaleProps) {
  if (!sameOrigin(request) || !await authenticated()) return new NextResponse(null, { status: 403 });
  const form = await readForm(request, 2048);
  const reference = form?.get('reference');
  const status = form?.get('status');
  if (typeof reference !== 'string' || !applicationReference.test(reference) ||
      typeof status !== 'string' || !applicationStatuses.some(([value]) => value === status)) {
    return new NextResponse(null, { status: 400 });
  }
  if (!await updateApplicationStatus(reference, status)) return new NextResponse(null, { status: 404 });
  const { locale } = getTranslation((await params).locale);
  return new NextResponse(null, { status: 303, headers: {
    Location: localPath(locale, '/admin?onglet=cv&misajour=' + reference + '#' + reference), 'Cache-Control': 'no-store',
  } });
}
