import type { NextRequest } from 'next/server';
import { submit } from '../../../lib/submit';
export const runtime = 'nodejs';
export function POST(request: NextRequest) {
  return submit(request, 'contact');
}
