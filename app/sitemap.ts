import type { MetadataRoute } from 'next';
import { localPath } from '../lib/locale';
import { company, services } from '../lib/company';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!company.site) return [];
  return ['/', '/a-propos', '/services', ...services.map(service => '/services/' + service.slug),
    '/realisations', '/recrutement', '/demande-de-devis', '/contact', '/confidentialite', '/mentions-legales'].flatMap(path => {
    const fr = new URL(path, company.site).href;
    const ar = new URL(localPath('ar', path), company.site).href;
    const alternates = { languages: { 'fr-MA': fr, 'ar-MA': ar } };
    return [{ url: fr, alternates }, { url: ar, alternates }];
  });
}
