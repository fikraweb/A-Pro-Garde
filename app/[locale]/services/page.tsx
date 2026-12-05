import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { CTA, Eyebrow, FinalCTA, Intro, Photo } from '../../../components/shared';
import { services } from '../../../lib/company';
import { pageMeta } from '../../../lib/seo';

export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Nos expertises', 'Découvrez les prestations de gardiennage, de nettoyage professionnel et de jardinage d’A PRO GARDE.', '/services', (await params).locale); }

export default async function Services({ params }: LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  return <><Intro label={t("Nos expertises")} title={t("Trois métiers au service de vos espaces.")}><p>{t("Des interventions conçues selon les contraintes, la fréquentation et les besoins de votre site.")}</p></Intro>
    <div className="wrap service-index">{services.map(s => <article key={s.slug}><Photo src={s.image} alt={t(s.alt)} /><div><Eyebrow>{s.number} {t("/ Expertise")}</Eyebrow><h2>{t(s.title)}</h2><p>{t(s.description)}</p><CTA locale={locale} href={'/services/' + s.slug} muted>{t("Découvrir le service")}</CTA></div></article>)}</div><FinalCTA locale={locale} /></>;
}
