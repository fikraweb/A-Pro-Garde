import { Intro } from '../../components/shared';
import { company } from '../../lib/company';
import { pageMeta } from '../../lib/seo';
export const metadata = pageMeta('Mentions légales', 'Informations relatives à l’éditeur du site A PRO GARDE.', '/mentions-legales');

export default function Legal() {
  return <><Intro label="Informations juridiques" title="Mentions légales" /><div className="wrap prose">
    <h2>Éditeur du site</h2><p>{company.name}</p>{company.address && <p>{company.address}</p>}
    <p>{company.legal || 'Informations d’immatriculation, responsable de publication et hébergeur à renseigner avant publication.'}</p>
    <h2>Contact</h2><p><a href="/contact">Contacter A PRO GARDE</a></p>
    <h2>Visuels et réalisations</h2><p>Les visuels sont des illustrations. Les exemples de prestations présentés dans les réalisations sont des cas de démonstration.</p>
  </div></>;
}
