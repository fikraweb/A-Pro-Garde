import { getTranslation, type LocaleProps } from '../../lib/locale';
import { localPath } from '../../lib/locale';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, ShieldCheck, Sparkles, Leaf } from 'lucide-react';
import { CTA, Eyebrow, FinalCTA, Photo, ProjectGrid } from '../../components/shared';
import { company, commitments, services, steps } from '../../lib/company';
import { pageMeta } from '../../lib/seo';

const serviceIcons = { gardiennage: ShieldCheck, nettoyage: Sparkles, jardinage: Leaf };

export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Gardiennage, nettoyage et jardinage au Maroc', 'A PRO GARDE accompagne les entreprises et administrations dans le gardiennage, le nettoyage professionnel et l’entretien de leurs espaces verts.', '/', (await params).locale); }

export default async function Home({ params }: LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  return <>
    <section className="hero">
      <Photo src={company.heroImage} alt="" className="hero-photo" sizes="100vw" />
      <div className="hero-shade" />
      <div className="wrap hero-content">
        <div className="hero-copy">
          <Eyebrow>{t('Services aux entreprises · Maroc')}</Eyebrow>
          <h1>{t('Nous prenons soin de vos espaces.')}<br /><em>{t('Vous avancez sereinement.')}</em></h1>
          <p>{t('Des solutions professionnelles de gardiennage, nettoyage et entretien des espaces verts pour les entreprises, les administrations et les professionnels.')}</p>
          <div className="hero-actions">
            <CTA locale={locale}>{t('Parler de votre projet')}</CTA>
            <Link href="#expertises" className="button button-outline">{t('Explorer nos expertises')} <ArrowDown size={17} aria-hidden /></Link>
          </div>
        </div>
        <div className="hero-brand">
          <Image src={company.logoLockup} alt={company.name} width={1325} height={570} sizes="(max-width: 820px) 85vw, 47vw" preload />
        </div>
        <ul className="hero-services" aria-label={t('Nos expertises')}>
          {services.map(service => {
            const Icon = serviceIcons[service.slug];
            return <li key={service.slug}>
              <Link href={localPath(locale, '/services/' + service.slug)}>
                <Icon size={19} aria-hidden />
                <span>{t(service.title)}</span>
                <ArrowUpRight className="hero-service-arrow" size={16} aria-hidden />
              </Link>
            </li>;
          })}
        </ul>
      </div>
    </section>
    <section className="section wrap" id="expertises">
      <div className="section-heading"><div><Eyebrow>{t("Nos expertises")}</Eyebrow><h2>{t("Trois métiers.")}<br />{t("Des espaces maîtrisés.")}</h2></div><p>{t("De l’entrée du bâtiment jusqu’aux espaces extérieurs, nous adaptons nos prestations aux usages de chaque site.")}</p></div>
      <div className="service-grid">
        {services.map(s => <article key={s.slug} className={'service-tile service-' + s.slug}>
          <Photo src={s.image} alt={t(s.alt)} /><div className="tile-content"><span className="tile-number">{s.number}</span><div><h3>{t(s.title)}</h3><p>{t(s.headline)} {t(s.description)}</p><Link className="text-link" href={localPath(locale, '/services/' + s.slug)}>{t("Découvrir le service")} <ArrowUpRight size={20} aria-hidden /></Link></div></div>
        </article>)}
      </div>
    </section>
    <section className="about-strip"><div className="wrap about-layout"><Photo src="/images/a-propos.webp" alt={t("Façade commerciale contemporaine et végétation")} /><div><Eyebrow>{t("À propos de nous")}</Eyebrow><h2>{t("Des espaces bien entretenus. Des environnements mieux maîtrisés.")}</h2><p>{t("A PRO GARDE conçoit ses prestations autour de la réalité de votre site. Nous clarifions vos priorités, les consignes et le rythme d’intervention pour que la prestation s’intègre à votre activité.")}</p><CTA locale={locale} href={"/a-propos"} muted>{t("Découvrir A PRO GARDE")}</CTA></div></div></section>
    <section className="section wrap values-layout"><div><Eyebrow>{t("Nos engagements")}</Eyebrow><h2>{t("Pourquoi A PRO GARDE ?")}</h2></div><ul className="line-list">{commitments.map(item => <li key={item}>{t(item)}<ArrowUpRight size={21} aria-hidden /></li>)}</ul></section>
    <section className="journey"><div className="wrap"><Eyebrow>{t("Notre méthode")}</Eyebrow><h2>{t("De votre besoin à l’intervention.")}</h2><ol className="timeline">{steps.map((step, i) => <li key={step}><span>0{i + 1}</span>{t(step)}</li>)}</ol></div></section>
    <section className="section wrap"><div className="section-heading"><div><Eyebrow>{t("Réalisations")}</Eyebrow><h2>{t("Les espaces en pratique.")}</h2></div><CTA locale={locale} href={"/realisations"} muted>{t("Voir les exemples")}</CTA></div><ProjectGrid locale={locale} /></section>
    <FinalCTA locale={locale} />
  </>;
}
