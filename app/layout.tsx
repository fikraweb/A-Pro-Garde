import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import './globals.css';
import { Nav } from '../components/nav';
import { Footer } from '../components/shared';
import { company, services } from '../lib/company';

export const metadata: Metadata = {
  title: { default: 'A PRO GARDE | Services aux entreprises au Maroc', template: '%s | A PRO GARDE' },
  description: 'Gardiennage, nettoyage professionnel et entretien des espaces verts pour les entreprises et administrations au Maroc.',
  icons: { icon: company.logo },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  const structured = { '@context': 'https://schema.org', '@type': 'Organization', name: company.name,
    ...(company.site && { url: company.site }), ...(company.phone && { telephone: company.phone }),
    ...(company.email && { email: company.email }), ...(company.address && { address: company.address }),
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Services aux entreprises', itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, areaServed: 'Maroc' } })) } };
  return <html lang="fr-MA"><body><a className="skip" href="#contenu">Aller au contenu</a><Nav /><main id="contenu">{children}</main><Footer /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} /></body></html>;
}
