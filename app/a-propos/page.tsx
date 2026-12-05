import { Eyebrow, FinalCTA, Intro, Photo } from '../../components/shared';
import { commitments, steps } from '../../lib/company';
import { pageMeta } from '../../lib/seo';
export const metadata = pageMeta('À propos', 'Découvrez l’approche d’A PRO GARDE pour organiser des prestations adaptées à votre site.', '/a-propos');

export default function About() {
  return <><Intro label="À propos" title="Des espaces bien entretenus. Des environnements mieux maîtrisés." />
    <div className="wrap about-page"><Photo src="/images/a-propos.webp" alt="Architecture commerciale bordée de végétation" priority /><div><Eyebrow>Notre approche</Eyebrow><p>Les contraintes d’un bureau, d’une administration ou d’une résidence diffèrent. A PRO GARDE part des usages réels de chaque site pour définir les prestations, leur fréquence et les consignes d’intervention.</p><p>Nous accompagnons les responsables de site depuis l’expression du besoin jusqu’à la mise en place du service. Le suivi des demandes permet d’ajuster l’intervention lorsque les priorités évoluent.</p></div></div>
    <section className="section wrap values-layout"><h2>Nos engagements</h2><ul className="line-list">{commitments.map(item => <li key={item}>{item}</li>)}</ul></section>
    <section className="journey"><div className="wrap"><h2>Notre méthode</h2><ol className="timeline">{steps.map((step, i) => <li key={step}><span>0{i + 1}</span>{step}</li>)}</ol></div></section><FinalCTA /></>;
}
