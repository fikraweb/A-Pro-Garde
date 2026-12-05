import { arabic } from './translations';

export type Locale = 'fr' | 'ar';

export function translate(locale: Locale, text: string) {
  if (locale !== 'ar') return text;
  const length = /^Limite de (\d+) caractères\.$/.exec(text);
  return length ? `الحد الأقصى ${length[1]} حرفًا.` : arabic[text] ?? text;
}

export function localPath(locale: Locale, path: string) {
  if (locale !== 'ar' || !path.startsWith('/') || path.startsWith('//')) return path;
  return path === '/' ? '/ar' : '/ar' + path;
}

export type LocaleProps = { params: Promise<{ locale: string }> };

export function getTranslation(language: string) {
  const locale: Locale = language === 'ar' ? 'ar' : 'fr';
  return { locale, t: (text: string) => translate(locale, text) };
}
