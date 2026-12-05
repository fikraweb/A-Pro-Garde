import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { FinalCTA, Intro, ProjectGrid } from '../../../components/shared';
import { pageMeta } from '../../../lib/seo';
export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Réalisations', 'Exemples illustratifs de prestations de gardiennage, nettoyage et entretien paysager.', '/realisations', (await params).locale); }

export default async function Projects({ params }: LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  return <><Intro label={t("Réalisations")} title={t("Les espaces en pratique.")}><p>{t("Ces mises en situation illustrent des prestations possibles.")}</p></Intro><section className="wrap project-page" aria-label={t("Exemples illustratifs")}><ProjectGrid locale={locale} /></section><FinalCTA locale={locale} /></>;
}
