import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { addReview } from '../../../lib/client-reviews';
import { readForm, sameOrigin } from '../../../lib/http';
import { localPath } from '../../../lib/locale';
import { acceptAttempt } from '../../../lib/store';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  const locale = request.nextUrl.searchParams.get('lang') === 'ar' ? 'ar' : 'fr';
  const redirect = (status: string) => new NextResponse(null, {
    status: 303, headers: { Location: localPath(locale, '/realisations?avis=' + status + '#laisser-un-avis'), 'Cache-Control': 'no-store' },
  });
  const form = await readForm(request, 16384);
  const name = form?.get('name');
  const comment = form?.get('comment');
  const rating = form?.get('rating');
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
      typeof comment !== 'string' || !comment.trim() || comment.trim().length > 1000 ||
      typeof rating !== 'string' || !/^[1-5]$/.test(rating) || form?.get('consent') !== 'on') {
    return redirect('invalide');
  }

  try {
    const ip = request.headers.get('cf-connecting-ip');
    if (ip) {
      const key = createHash('sha256').update(ip).digest('hex');
      if (!await acceptAttempt('review-' + key, 6, 3600_000)) return redirect('limite');
    }
    await addReview(name.trim(), comment.trim(), Number(rating));
    return redirect('recu');
  } catch (error) {
    console.error('Stockage des avis indisponible', error);
    return redirect('indisponible');
  }
}
