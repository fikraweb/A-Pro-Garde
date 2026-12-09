import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { FinalCTA, Intro } from '../../../components/shared';
import { ClientReferences, ClientReviews } from '../../../components/references';
import { pageMeta } from '../../../lib/seo';
export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Réalisations', 'Découvrez les sites où A PRO GARDE est intervenue et les avis de ses clients.', '/realisations', (await params).locale); }

export default async function Projects({ params, searchParams }: LocaleProps & { searchParams: Promise<{ avis?: string }> }) {
  const { locale, t } = getTranslation((await params).locale);
  return <>
    <Intro label={t('Réalisations')} title={t('Nos références clients')}>
      <p>{t('Découvrez les sites où A PRO GARDE est intervenue.')}</p>
    </Intro>
    <section className="wrap project-page" aria-label={t('Nos références clients')}>
      <ClientReferences locale={locale} />
    </section>
    <ClientReviews locale={locale} status={(await searchParams).avis} />
    <FinalCTA locale={locale} />
  </>;
}
