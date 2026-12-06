import { NextResponse, type NextRequest } from 'next/server';
import { authenticated } from '../../../../lib/auth';
import { readForm, sameOrigin } from '../../../../lib/http';
import { getTranslation, localPath, type LocaleProps } from '../../../../lib/locale';
import { saveSiteSettings } from '../../../../lib/site-settings';

export async function POST(request: NextRequest, { params }: LocaleProps) {
  if (!sameOrigin(request) || !await authenticated()) return new NextResponse(null, { status: 403 });
  const form = await readForm(request, 65536);
  const saved = form ? await saveSiteSettings(form) : false;
  const { locale } = getTranslation((await params).locale);
  return new NextResponse(null, { status: 303, headers: {
    Location: localPath(locale, '/admin?onglet=parametres&' + (saved ? 'enregistre=1' : 'invalide=1')),
    'Cache-Control': 'no-store',
  } });
}
