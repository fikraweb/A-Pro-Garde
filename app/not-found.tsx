import { CTA, Intro } from '../components/shared';
export default function NotFound() {
  return <Intro label="Erreur 404" title="Cette page est introuvable."><CTA href="/">Retour à l’accueil</CTA></Intro>;
}
