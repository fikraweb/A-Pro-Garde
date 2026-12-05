import { notFound } from 'next/navigation';
import { CTA, Eyebrow, FinalCTA, Photo } from '../../../components/shared';
import { services } from '../../../lib/company';
import { pageMeta } from '../../../lib/seo';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find(s => s.slug === slug);
  if (!service) notFound();
  return pageMeta(service.title, service.description, '/services/' + slug);
}
export default async function Service({ params }: Props) {
  const { slug } = await params;
  const service = services.find(s => s.slug === slug);
  if (!service) notFound();
  return <div className={'detail detail-' + slug}>
    <header className="detail-hero">
      <Photo src={service.image} alt={service.alt} priority sizes="100vw" />
      <div className="detail-title"><Eyebrow>{service.number} / Notre expertise</Eyebrow><h1>{service.title}</h1><p>{service.headline}</p><CTA href={'/demande-de-devis?service=' + slug} /></div>
    </header>
    <section className="section wrap detail-intro"><div><Eyebrow>Sur votre site</Eyebrow><h2>{service.description}</h2><p>{service.clients}</p></div><div><h3>Nos prestations</h3><ul className="line-list">{service.prestations.map(item => <li key={item}>{item}</li>)}</ul></div></section>
    <section className="detail-benefits"><div className="wrap"><h2>Ce que la prestation vous apporte</h2><ul>{service.benefits.map(item => <li key={item}>{item}</li>)}</ul></div></section>
    <section className="wrap section faq"><h2>Questions fréquentes</h2><div>{service.faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <FinalCTA />
  </div>;
}
