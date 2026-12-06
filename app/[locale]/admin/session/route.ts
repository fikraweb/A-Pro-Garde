import { localPath, getTranslation, type LocaleProps } from '../../../../lib/locale';
import { NextRequest, NextResponse } from 'next/server';
import { checkAdminPassword, sessionCookie } from '../../../../lib/auth';
import { readForm, sameOrigin } from '../../../../lib/http';
import { acceptAttempt, closeSession, openSession } from '../../../../lib/store';

function redirect(path: string) {
  return new NextResponse(null, { status: 303, headers: { Location: path, 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest, { params }: LocaleProps) {
  const { locale } = getTranslation((await params).locale);
  const admin = localPath(locale, '/admin');
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  if (Number(request.headers.get('content-length')) > 8192) return new NextResponse(null, { status: 413 });
  const data = await readForm(request, 8192);
  if (!data) return new NextResponse(null, { status: 400 });
  const current = request.cookies.get(sessionCookie)?.value;
  if (data.get('action') === 'logout') {
    await closeSession(current);
    const response = redirect(admin);
    response.cookies.delete(sessionCookie);
    return response;
  }
  if (!await acceptAttempt('admin-login', 10, 10 * 60 * 1000)) return redirect(admin + '?error=limite');
  if (!await checkAdminPassword(String(data.get('password') || ''))) return redirect(admin + '?error=connexion');
  await closeSession(current);
  const response = redirect(admin);
  const secure = process.env.SITE_URL ? process.env.SITE_URL.startsWith('https://') : request.nextUrl.protocol === 'https:';
  response.cookies.set(sessionCookie, await openSession(), { httpOnly: true, sameSite: 'strict', secure, path: '/', maxAge: 8 * 60 * 60 });
  return response;
}
