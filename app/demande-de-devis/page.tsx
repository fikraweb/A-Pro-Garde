import { QuoteForm } from '../../components/forms';
import { Intro } from '../../components/shared';
import { services } from '../../lib/company';
import { pageMeta } from '../../lib/seo';
export const metadata = pageMeta('Demande de devis', 'Décrivez votre projet de gardiennage, de nettoyage ou d’entretien des espaces verts.', '/demande-de-devis');

export default async function Quote({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const initial = services.find(s => s.slug === service)?.slug;
  return <><Intro label="Demande de devis" title="Parlons de votre projet."><p>Quelques informations sur votre site nous aideront à comprendre vos besoins.</p></Intro><div className="wrap form-wrap"><QuoteForm key={initial} initial={initial} /></div></>;
}
