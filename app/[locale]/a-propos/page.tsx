import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { Eyebrow, FinalCTA, Intro, Photo } from '../../../components/shared';
import { commitments, steps } from '../../../lib/company';
import { pageMeta } from '../../../lib/seo';
export async function generateMetadata({ params }: LocaleProps) { return pageMeta('À propos', 'Découvrez l’approche d’A PRO GARDE pour organiser des prestations adaptées à votre site.', '/a-propos', (await params).locale); }

export default async function About({ params }: LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  return <><Intro label={t("À propos")} title={t("Des espaces bien entretenus. Des environnements mieux maîtrisés.")} />
    <div className="wrap about-page"><Photo src="/images/a-propos.webp" alt={t("Architecture commerciale bordée de végétation")} priority /><div><Eyebrow>{t("Notre approche")}</Eyebrow><p>{t("Les contraintes d’un bureau, d’une administration ou d’une résidence diffèrent. A PRO GARDE part des usages réels de chaque site pour définir les prestations, leur fréquence et les consignes d’intervention.")}</p><p>{t("Nous accompagnons les responsables de site depuis l’expression du besoin jusqu’à la mise en place du service. Le suivi des demandes permet d’ajuster l’intervention lorsque les priorités évoluent.")}</p></div></div>
    <section className="section wrap values-layout"><h2>{t("Nos engagements")}</h2><ul className="line-list">{commitments.map(item => <li key={item}>{t(item)}</li>)}</ul></section>
    <section className="journey"><div className="wrap"><h2>{t("Notre méthode")}</h2><ol className="timeline">{steps.map((step, i) => <li key={step}><span>0{i + 1}</span>{t(step)}</li>)}</ol></div></section><FinalCTA locale={locale} /></>;
}
