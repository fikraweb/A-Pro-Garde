import 'server-only';
import { cache } from 'react';
import { company } from './company';
import { database } from './store';

export const contactFields = [
  ['phone', 'Téléphone', 'tel', 40],
  ['phoneSecondary', 'Téléphone secondaire', 'tel', 40],
  ['whatsapp', 'WhatsApp', 'tel', 40],
  ['email', 'Email', 'email', 180],
  ['address', 'Adresse', 'text', 400],
  ['hours', 'Horaires', 'text', 240],
  ['map', 'Lien de la carte', 'url', 1200],
  ['mapEmbed', 'URL de la carte intégrée', 'url', 1200],
  ['social', 'Réseaux sociaux', 'url', 1200],
  ['legal', 'Mentions légales', 'textarea', 4000],
  ['privacy', 'Confidentialité', 'textarea', 4000],
] as const;

export const homeFields = [
  ['headlineFr', 'Titre principal (FR)', 'text', 150],
  ['accentFr', 'Titre accentué (FR)', 'text', 150],
  ['introFr', 'Introduction (FR)', 'textarea', 420],
  ['headlineAr', 'Titre principal (AR)', 'text', 150],
  ['accentAr', 'Titre accentué (AR)', 'text', 150],
  ['introAr', 'Introduction (AR)', 'textarea', 420],
] as const;

const fields = [...contactFields, ...homeFields];
type Setting = typeof fields[number][0];
type SiteSettings = Record<Setting, string>;

const defaults: SiteSettings = {
  phone: company.phone, phoneSecondary: company.phoneSecondary, whatsapp: company.whatsapp, email: company.email, address: company.address,
  hours: company.hours, map: company.map, mapEmbed: company.mapEmbed, social: company.social,
  legal: company.legal, privacy: company.privacy,
  headlineFr: '', accentFr: '', introFr: '', headlineAr: '', accentAr: '', introAr: '',
};

export const getSiteSettings = cache(async () => {
  const row = await database().get<{ fields: string }>('SELECT fields FROM site_settings WHERE id = 1');
  return row ? { ...defaults, ...JSON.parse(row.fields) as Partial<SiteSettings> } : defaults;
});

export function whatsappNumber(settings: SiteSettings) {
  return [settings.whatsapp, settings.phone, settings.phoneSecondary]
    .map(value => value.replace(/\D/g, '').replace(/^00/, '').replace(/^0(?=[5-7]\d{8}$)/, '212'))
    .find(value => /^[1-9]\d{7,14}$/.test(value));
}

export async function saveSiteSettings(form: FormData) {
  const updates: Partial<SiteSettings> = {};
  for (const [key, , type, limit] of fields) {
    const entry = form.get(key);
    if (typeof entry !== 'string') return false;
    const value = entry.trim();
    if (value.length > limit) return false;
    if (type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return false;
    if (type === 'tel' && value && !/^\+?[0-9 ().-]{6,39}$/.test(value)) return false;
    if (type === 'url' && value) {
      try {
        const url = new URL(value);
        if (url.protocol !== 'https:' || url.username || url.password) return false;
      } catch { return false; }
    }
    updates[key] = value;
  }
  await database().run(`INSERT INTO site_settings (id, fields) VALUES (1, ?)
    ON CONFLICT(id) DO UPDATE SET fields = excluded.fields`, JSON.stringify(updates));
  return true;
}
