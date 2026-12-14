import { getSiteSettings } from '../../lib/site-settings';
import { getTranslation, type LocaleProps } from '../../lib/locale';
import { localPath } from '../../lib/locale';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, FileText } from 'lucide-react';
import { CTA, Eyebrow, FinalCTA, Photo } from '../../components/shared';
import { commitments, company, services, steps } from '../../lib/company';
import { ClientReferences, ClientReviews } from '../../components/references';
import { HeroEmblem } from '../../components/hero-emblem';
import { pageMeta } from '../../lib/seo';

export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Gardiennage, nettoyage et jardinage au Maroc', 'A PRO GARDE accompagne les entreprises et administrations dans le gardiennage, le nettoyage professionnel et l’entretien de leurs espaces verts.', '/', (await params).locale); }

export default async function Home({ params }: LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  const settings = await getSiteSettings();
  const headline = locale === 'ar' ? settings.headlineAr : settings.headlineFr;
  const accent = locale === 'ar' ? settings.accentAr : settings.accentFr;
  const intro = locale === 'ar' ? settings.introAr : settings.introFr;
  const website = company.site && locale === 'fr' ? {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': new URL('/#website', company.site).href,
    name: company.name,
    alternateName: 'APROGARDE',
    url: new URL('/', company.site).href,
    inLanguage: ['fr-MA', 'ar-MA'],
    publisher: { '@id': new URL('/#organisation', company.site).href },
  } : null;
  return <div className="home">
    {website && <script type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, '\\u003c') }} />}
    <section className="hero">
      <div className="hero-scene" aria-hidden="true">
        <Image src="/images/hero-courtyard.webp" alt="" fill sizes="100vw" unoptimized preload />
      </div>
      <div className="wrap hero-content">
        <HeroEmblem logo={company.logo} name={company.name} />
        <div className="hero-copy">
          <Eyebrow>{company.name}</Eyebrow>
          <h1>
            <span>{headline || t('Votre partenaire de confiance')}</span>{' '}
            {(accent || !headline) && <em>{accent || t('en sécurité, propreté et entretien.')}</em>}
          </h1>
          <p>{intro || t('Des solutions professionnelles adaptées à vos besoins, pour des espaces sécurisés, propres et accueillants.')}</p>
        </div>
        <div className="hero-actions">
          <Link href="#expertises" className="button">{t('Découvrir nos services')} <ArrowUpRight size={18} aria-hidden /></Link>
          <CTA locale={locale} href="/contact" muted>{t('Contactez-nous')}</CTA>
          <Link href={localPath(locale, '/recrutement#candidature')} className="button button-outline">
            {t('Déposer mon CV')} <FileText size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <nav className="wrap hero-expertises" aria-label={t('Nos expertises')}>
        {services.map(service => <Link key={service.slug} href={localPath(locale, '/services/' + service.slug)}>
          {t({ gardiennage: 'Sécurité', nettoyage: 'Propreté', jardinage: 'Espaces verts' }[service.slug])}
        </Link>)}
      </nav>
    </section>
    <section className="section wrap" id="expertises">
      <div className="section-heading"><div><Eyebrow>{t("Nos expertises")}</Eyebrow><h2>{t("Trois métiers.")}<br />{t("Des espaces maîtrisés.")}</h2></div><p>{t("De l’entrée du bâtiment jusqu’aux espaces extérieurs, nous adaptons nos prestations aux usages de chaque site.")}</p></div>
      <div className="service-grid">
        {services.map(service => <article key={service.slug} className="service-tile">
          <div className="service-image">
            <Image src={service.image} alt={t(service.alt)} width={887} height={444} unoptimized />
          </div>
          <div className="tile-content">
            <h3>{t(service.title)}</h3>
            <p>{t(service.headline)} {t(service.description)}</p>
            <Link className="text-link" href={localPath(locale, '/services/' + service.slug)}>
              {t('Découvrir le service')} <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
        </article>)}
      </div>
    </section>
    <section className="about-strip"><div className="wrap about-layout"><Photo src="/images/a-propos.webp" alt={t("Façade commerciale contemporaine et végétation")} /><div><Eyebrow>{t("À propos de nous")}</Eyebrow><h2>{t("Des espaces bien entretenus. Des environnements mieux maîtrisés.")}</h2><p>{t("A PRO GARDE conçoit ses prestations autour de la réalité de votre site. Nous clarifions vos priorités, les consignes et le rythme d’intervention pour que la prestation s’intègre à votre activité.")}</p><CTA locale={locale} href={"/a-propos"} muted>{t("Découvrir A PRO GARDE")}</CTA></div></div></section>
    <section className="section wrap values-layout"><div><Eyebrow>{t("Nos engagements")}</Eyebrow><h2>{t("Pourquoi A PRO GARDE ?")}</h2></div><ul className="line-list">{commitments.map(item => <li key={item}>{t(item)}<ArrowUpRight size={21} aria-hidden /></li>)}</ul></section>
    <section className="journey"><div className="wrap"><Eyebrow>{t("Notre méthode")}</Eyebrow><h2>{t("De votre besoin à l’intervention.")}</h2><ol className="timeline">{steps.map((step, i) => <li key={step}><span>0{i + 1}</span>{t(step)}</li>)}</ol></div></section>
    <section className="section wrap"><div className="section-heading"><div><Eyebrow>{t("Réalisations")}</Eyebrow><h2>{t("Nos références clients")}</h2></div><CTA locale={locale} href={"/realisations"} muted>{t("Voir nos références")}</CTA></div><ClientReferences locale={locale} preview /></section>
    <ClientReviews locale={locale} preview />
    <FinalCTA locale={locale} />
  </div>;
}
