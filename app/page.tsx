import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { CTA, Eyebrow, FinalCTA, Photo, ProjectGrid } from '../components/shared';
import { commitments, services, steps } from '../lib/company';
import { pageMeta } from '../lib/seo';

export const metadata = pageMeta('Gardiennage, nettoyage et jardinage au Maroc', 'A PRO GARDE accompagne les entreprises et administrations dans le gardiennage, le nettoyage professionnel et l’entretien de leurs espaces verts.', '/');

export default function Home() {
  return <>
    <section className="hero">
      <Photo src="/images/architecture.webp" alt="" className="hero-photo" priority sizes="100vw" />
      <div className="hero-shade" />
      <div className="wrap hero-content">
        <Eyebrow>Services aux entreprises · Maroc</Eyebrow>
        <h1>Nous prenons soin<br className="desktop-break" /> de vos espaces.<br /><em>Vous avancez<br className="desktop-break" /> sereinement.</em></h1>
        <p>Des solutions professionnelles de gardiennage, nettoyage et entretien des espaces verts pour les entreprises, les administrations et les professionnels.</p>
        <div className="hero-actions"><CTA>Parler de votre projet</CTA><Link href="#expertises" className="button button-outline">Explorer nos expertises <ArrowDown size={17} aria-hidden /></Link></div>
        <div className="hero-index"><span>A PRO GARDE</span><span>SECURITY · CLEANING · LANDSCAPING</span></div>
      </div>
    </section>
    <section className="section wrap" id="expertises">
      <div className="section-heading"><div><Eyebrow>Nos expertises</Eyebrow><h2>Trois métiers.<br />Des espaces maîtrisés.</h2></div><p>De l’entrée du bâtiment jusqu’aux espaces extérieurs, nous adaptons nos prestations aux usages de chaque site.</p></div>
      <div className="service-grid">
        {services.map(s => <article key={s.slug} className={'service-tile service-' + s.slug}>
          <Photo src={s.image} alt={s.alt} /><div className="tile-content"><span className="tile-number">{s.number}</span><div><h3>{s.title}</h3><p>{s.headline} {s.description}</p><Link className="text-link" href={'/services/' + s.slug}>Découvrir le service <ArrowUpRight size={20} aria-hidden /></Link></div></div>
        </article>)}
      </div>
    </section>
    <section className="about-strip"><div className="wrap about-layout"><Photo src="/images/a-propos.webp" alt="Façade commerciale contemporaine et végétation" /><div><Eyebrow>À propos de nous</Eyebrow><h2>Des espaces bien entretenus. Des environnements mieux maîtrisés.</h2><p>A PRO GARDE conçoit ses prestations autour de la réalité de votre site. Nous clarifions vos priorités, les consignes et le rythme d’intervention pour que la prestation s’intègre à votre activité.</p><CTA href="/a-propos" muted>Découvrir A PRO GARDE</CTA></div></div></section>
    <section className="section wrap values-layout"><div><Eyebrow>Nos engagements</Eyebrow><h2>Pourquoi A PRO GARDE ?</h2></div><ul className="line-list">{commitments.map(item => <li key={item}>{item}<ArrowUpRight size={21} aria-hidden /></li>)}</ul></section>
    <section className="journey"><div className="wrap"><Eyebrow>Notre méthode</Eyebrow><h2>De votre besoin à l’intervention.</h2><ol className="timeline">{steps.map((step, i) => <li key={step}><span>0{i + 1}</span>{step}</li>)}</ol></div></section>
    <section className="section wrap"><div className="section-heading"><div><Eyebrow>Réalisations</Eyebrow><h2>Les espaces en pratique.</h2></div><CTA href="/realisations" muted>Voir les exemples</CTA></div><ProjectGrid /></section>
    <FinalCTA />
  </>;
}
