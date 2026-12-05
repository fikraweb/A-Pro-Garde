import { CTA, Eyebrow, FinalCTA, Intro, Photo } from '../../components/shared';
import { services } from '../../lib/company';
import { pageMeta } from '../../lib/seo';

export const metadata = pageMeta('Nos expertises', 'Découvrez les prestations de gardiennage, de nettoyage professionnel et de jardinage d’A PRO GARDE.', '/services');

export default function Services() {
  return <><Intro label="Nos expertises" title="Trois métiers au service de vos espaces."><p>Des interventions conçues selon les contraintes, la fréquentation et les besoins de votre site.</p></Intro>
    <div className="wrap service-index">{services.map(s => <article key={s.slug}><Photo src={s.image} alt={s.alt} /><div><Eyebrow>{s.number} / Expertise</Eyebrow><h2>{s.title}</h2><p>{s.description}</p><CTA href={'/services/' + s.slug} muted>Découvrir le service</CTA></div></article>)}</div><FinalCTA /></>;
}
