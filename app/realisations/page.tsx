import { FinalCTA, Intro, ProjectGrid } from '../../components/shared';
import { pageMeta } from '../../lib/seo';
export const metadata = pageMeta('Réalisations', 'Exemples illustratifs de prestations de gardiennage, nettoyage et entretien paysager.', '/realisations');

export default function Projects() {
  return <><Intro label="Réalisations" title="Les espaces en pratique."><p>Ces mises en situation illustrent des prestations possibles.</p></Intro><section className="wrap project-page" aria-label="Exemples illustratifs"><ProjectGrid /></section><FinalCTA /></>;
}
