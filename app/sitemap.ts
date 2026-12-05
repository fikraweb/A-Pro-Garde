import type { MetadataRoute } from 'next';
import { company, services } from '../lib/company';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!company.site) return [];
  return ['/', '/a-propos', '/services', ...services.map(service => '/services/' + service.slug),
    '/realisations', '/demande-de-devis', '/contact', '/confidentialite', '/mentions-legales'].map(path => ({
    url: new URL(path, company.site).href,
  }));
}
