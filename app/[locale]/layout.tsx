import { getSiteSettings, whatsappNumber } from '../../lib/site-settings';
import { MessageCircle, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import '@fontsource-variable/noto-sans-arabic';
import '../globals.css';
import { getTranslation, localPath, type LocaleProps } from '../../lib/locale';
import { Nav } from '../../components/nav';
import { Footer } from '../../components/shared';
import { company, services } from '../../lib/company';

export async function generateMetadata({ params }: LocaleProps): Promise<Metadata> {
  const { t } = getTranslation((await params).locale);
  return {
    title: { default: 'A PRO GARDE | ' + t('Services aux entreprises au Maroc'), template: '%s | A PRO GARDE' },
    description: t('Gardiennage, nettoyage professionnel et entretien des espaces verts pour les entreprises et administrations au Maroc.'),
    icons: { icon: '/icon.png' },
  };
}
export default async function Layout({ children, params }: { children: React.ReactNode } & LocaleProps) {
  const { locale: language } = await params;
  if (language !== 'fr' && language !== 'ar') notFound();
  const { locale, t } = getTranslation(language);
  const settings = await getSiteSettings();
  const whatsapp = whatsappNumber(settings);
  const structured = { '@context': 'https://schema.org', '@type': 'Organization', name: company.name,
    ...(company.site && { '@id': new URL('/#organisation', company.site).href,
      url: new URL('/', company.site).href, logo: new URL(company.logo, company.site).href }), ...(settings.phone && { telephone: settings.phone }),
    ...(settings.email && { email: settings.email }), ...(settings.address && { address: settings.address }), areaServed: { '@type': 'Country', name: 'Morocco' },
    hasOfferCatalog: { '@type': 'OfferCatalog', name: t('Services aux entreprises'), itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t(s.title), description: t(s.description),
      ...(company.site && { url: new URL(localPath(locale, '/services/' + s.slug), company.site).href }) } })) } };
  return <html lang={locale + "-MA"} dir={locale === "ar" ? "rtl" : "ltr"}><body><a className="skip" href="#contenu">{t('Aller au contenu')}</a><Nav locale={locale} /><main id="contenu" tabIndex={-1}>{children}</main><Footer locale={locale} social={settings.social} phones={[settings.phone, settings.phoneSecondary]} />{whatsapp && <a className="whatsapp-float" href={'https://wa.me/' + whatsapp} target="_blank" rel="noreferrer" aria-label={t('Écrire sur WhatsApp')}>
    <span className="whatsapp-symbol" aria-hidden="true"><MessageCircle size={27} /><Phone size={13} /></span><span className="whatsapp-label" aria-hidden="true">WhatsApp</span>
  </a>}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} /></body></html>;
}
