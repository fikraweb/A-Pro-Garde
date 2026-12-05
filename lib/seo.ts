import type { Metadata } from 'next';
import { company } from './company';
import { getTranslation, localPath } from './locale';

export function pageMeta(title: string, description: string, path: string, language: string, index = true): Metadata {
  const { locale, t } = getTranslation(language);
  const absolute = (target: string) => new URL(target, company.site).href;
  const url = company.site ? absolute(localPath(locale, path)) : undefined;
  return {
    title: t(title), description: t(description),
    alternates: url ? { canonical: url, languages: {
      'fr-MA': absolute(path), 'ar-MA': absolute(localPath('ar', path)),
    } } : undefined,
    robots: index ? undefined : { index: false, follow: false },
    openGraph: { title: t(title) + ' | A PRO GARDE', description: t(description), url, locale: locale + '_MA', siteName: company.name,
      images: company.site ? [absolute('/images/architecture.webp')] : undefined },
  };
}
