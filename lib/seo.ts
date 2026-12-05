import type { Metadata } from 'next';
import { company } from './company';

export function pageMeta(title: string, description: string, path: string, index = true): Metadata {
  const url = company.site ? new URL(path, company.site).href : undefined;
  return {
    title, description, alternates: url ? { canonical: url } : undefined,
    robots: index ? undefined : { index: false, follow: false },
    openGraph: { title: title + ' | A PRO GARDE', description, url, locale: 'fr_MA', siteName: company.name,
      images: company.site ? [new URL('/images/architecture.webp', company.site).href] : undefined },
  };
}
