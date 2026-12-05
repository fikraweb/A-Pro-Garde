'use client';

import { useParams } from 'next/navigation';
import { CTA, Intro } from '../../components/shared';
import { getTranslation } from '../../lib/locale';

export default function NotFound() {
  const { locale, t } = getTranslation(useParams<{ locale: string }>().locale);
  return <Intro label={t('Erreur 404')} title={t('Cette page est introuvable.')}>
    <CTA locale={locale} href="/">{t('Retour à l’accueil')}</CTA>
  </Intro>;
}
