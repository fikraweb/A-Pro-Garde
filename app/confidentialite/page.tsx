import { Intro } from '../../components/shared';
import { company } from '../../lib/company';
import { pageMeta } from '../../lib/seo';
export const metadata = pageMeta('Politique de confidentialité', 'Informations sur les données traitées par A PRO GARDE.', '/confidentialite');

export default function Privacy() {
  return <><Intro label="Données personnelles" title="Politique de confidentialité" /><div className="wrap prose">
    <h2>Demandes de devis et messages</h2><p>Les informations saisies dans les formulaires servent à répondre à votre demande, à évaluer votre projet et à assurer le suivi de nos échanges. Elles sont accessibles aux personnes chargées de ce suivi.</p>
    <h2>Vos données et vos droits</h2><p>Pour toute question relative à vos données ou pour demander leur rectification ou leur suppression, utilisez {company.email ? <a href={'mailto:' + company.email}>{company.email}</a> : <a href="/contact">le formulaire de contact</a>}.</p>
    <h2>Administration</h2><p>Un cookie de session est utilisé pour maintenir la connexion à l’espace d’administration.</p>
    {company.privacy ? <><h2>Informations complémentaires</h2><p>{company.privacy}</p></> : <p>Les informations sur le responsable du traitement, la durée de conservation et les destinataires sont à renseigner avant publication.</p>}
  </div></>;
}
