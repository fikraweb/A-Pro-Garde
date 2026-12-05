import type { MetadataRoute } from 'next';
import { company } from '../lib/company';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/ar/admin', '/api/'] },
    sitemap: company.site ? new URL('/sitemap.xml', company.site).href : undefined };
}
