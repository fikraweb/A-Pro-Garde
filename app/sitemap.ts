import type { MetadataRoute } from 'next';
import { languageAlternates } from '../lib/seo';
import { company, services } from '../lib/company';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!company.site) return [];
  return ['/', '/a-propos', '/services', ...services.map(service => '/services/' + service.slug),
    '/realisations', '/recrutement', '/demande-de-devis', '/contact', '/confidentialite', '/mentions-legales'].flatMap(path => {
    const languages = languageAlternates(path);
    return [languages['fr-MA'], languages['ar-MA']].map(url => ({ url, alternates: { languages } }));
  });
}
