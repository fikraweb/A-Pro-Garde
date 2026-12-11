import type { Metadata } from 'next';
import { company } from './company';
import { getTranslation, localPath } from './locale';

export function languageAlternates(path: string) {
  const french = new URL(path, company.site).href;
  return {
    'fr-MA': french,
    'ar-MA': new URL(localPath('ar', path), company.site).href,
    'x-default': french,
  };
}

export function pageMeta(title: string, description: string, path: string, language: string, index = true) {
  const { locale, t } = getTranslation(language);
  const absolute = (target: string) => new URL(target, company.site).href;
  const url = company.site ? absolute(localPath(locale, path)) : undefined;
  const image = company.site ? {
    url: absolute('/images/partage-apg.jpg'), width: 1200, height: 675,
    alt: t('Gardiennage, nettoyage et entretien des espaces verts au Maroc.'),
  } : undefined;
  const home = path === '/';
  const socialTitle = home ? company.name + ' | ' + t(title) : t(title) + ' | ' + company.name;
  const localizedDescription = t(description);
  return {
    title: home ? { absolute: socialTitle } : t(title), description: localizedDescription,
    alternates: url && index ? { canonical: url, languages: languageAlternates(path) } : undefined,
    robots: index ? undefined : { index: false, follow: false },
    openGraph: index ? {
      type: 'website', title: socialTitle, description: localizedDescription, url,
      locale: locale + '_MA', alternateLocale: locale === 'ar' ? 'fr_MA' : 'ar_MA', siteName: company.name,
      images: image ? [image] : undefined,
    } : undefined,
    twitter: index && image ? { card: 'summary_large_image', title: socialTitle, description: localizedDescription, images: [image] } : undefined,
  } satisfies Metadata;
}
