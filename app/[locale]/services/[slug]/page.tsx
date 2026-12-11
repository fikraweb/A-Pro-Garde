import { getTranslation, localPath } from '../../../../lib/locale';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CTA, Eyebrow, FinalCTA, Photo } from '../../../../components/shared';
import { company, services } from '../../../../lib/company';
import { pageMeta } from '../../../../lib/seo';

type Props = { params: Promise<{ slug: string; locale: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find(s => s.slug === slug);
  if (!service) notFound();
  return pageMeta(service.seoTitle, service.seoDescription, '/services/' + slug, (await params).locale);
}
export default async function Service({ params }: Props) {
  const { locale, t } = getTranslation((await params).locale);
  const { slug } = await params;
  const service = services.find(s => s.slug === slug);
  if (!service) notFound();
  const servicePath = '/services/' + service.slug;
  const trail = [
    { name: t('Accueil'), url: localPath(locale, '/') },
    { name: t('Nos expertises'), url: localPath(locale, '/services') },
    { name: t(service.title), url: localPath(locale, servicePath) },
  ];
  const breadcrumbs = company.site && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(({ name, url }, index) => ({
      '@type': 'ListItem', position: index + 1, name, item: new URL(url, company.site).href,
    })),
  };
  return <div className={'detail detail-' + slug}>
    {breadcrumbs && <script type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs).replace(/</g, '\\u003c') }} />}
    <header className="detail-hero">
      <Photo src={service.image} alt={t(service.alt)} priority sizes="100vw" />
      <div className="detail-title"><Eyebrow>{service.number} {t("/ Notre expertise")}</Eyebrow><h1>{t(service.title)}</h1><p>{t(service.headline)}</p><CTA locale={locale} href={'/demande-de-devis?service=' + slug} /></div>
    </header>
    <nav className="wrap service-breadcrumbs" aria-label={t('Fil d’Ariane')}>
      {trail.slice(0, -1).map(({ name, url }) => <Link key={url} href={url}>{name}</Link>)}
      <span aria-current="page">{t(service.title)}</span>
    </nav>
    <section className="section wrap detail-intro"><div><Eyebrow>{t("Sur votre site")}</Eyebrow><h2>{t(service.description)}</h2><p>{t(service.clients)}</p></div><div><h3>{t("Nos prestations")}</h3><ul className="line-list">{service.prestations.map(item => <li key={item}>{t(item)}</li>)}</ul></div></section>
    <section className="detail-benefits"><div className="wrap"><h2>{t("Ce que la prestation vous apporte")}</h2><ul>{service.benefits.map(item => <li key={item}>{t(item)}</li>)}</ul></div></section>
    <section className="wrap section faq"><h2>{t("Questions fréquentes")}</h2><div>{service.faq.map(([question, answer]) => <details key={question}><summary>{t(question)}</summary><p>{t(answer)}</p></details>)}</div></section>
    <FinalCTA locale={locale} />
  </div>;
}
