import Link from 'next/link';
import { publishedReviews } from '../lib/client-reviews';
import { localPath, translate, type Locale } from '../lib/locale';

export { ClientReferences } from './reference-carousel';

const feedback: Record<string, string> = {
  recu: 'Merci pour votre avis. Il sera visible après validation.',
  invalide: 'Vérifiez les champs et confirmez votre accord.',
  limite: 'Trop de tentatives. Réessayez dans quelques minutes.',
  indisponible: 'L’envoi est momentanément indisponible. Réessayez.',
};

export async function ClientReviews({ locale, preview = false, status }: { locale: Locale; preview?: boolean; status?: string }) {
  const t = (value: string) => translate(locale, value);
  const reviews = await publishedReviews(preview ? 3 : 60);
  const message = status && Object.hasOwn(feedback, status) ? feedback[status] : null;
  return <section className="wrap client-reviews" id="avis-clients" aria-labelledby="client-reviews-title">
    <div className="review-heading">
      <h2 id="client-reviews-title">{t('Avis clients')}</h2>
      {preview && <Link className="text-link" href={localPath(locale, '/realisations#laisser-un-avis')}>{t('Laisser un avis')}</Link>}
    </div>
    <div className="review-grid">
      {!reviews.length && <figure>
        <figcaption className="review-byline">
          <span className="review-author">{t('Direction de l’institut informatique IPIAB')}</span>
          <span className="review-example">{t('Exemple d’avis')}</span>
        </figcaption>
        <blockquote>{t('Merci à l’équipe A PRO GARDE pour son travail professionnel et soigné. Nous avons apprécié votre sérieux et votre suivi.')}</blockquote>
      </figure>}
      {reviews.map(review => <figure key={review.id}>
        <figcaption className="review-byline">
          <bdi className="review-author">{review.name}</bdi>
          <span>{t('Note')} <bdi>{review.rating}/5</bdi></span>
        </figcaption>
        <blockquote className="review-text" dir="auto">{review.comment}</blockquote>
      </figure>)}
    </div>
    {!preview && <form id="laisser-un-avis" className="review-form contact-form" method="post" action={'/api/avis?lang=' + locale}>
      <h3>{t('Laisser un avis')}</h3>
      {message && <p role={status === 'recu' ? 'status' : 'alert'}>{t(message)}</p>}
      <div className="fields">
        <label className="field">{t('Nom complet')} *<input name="name" autoComplete="name" maxLength={100} required /></label>
        <label className="field">{t('Note')} *<select name="rating" defaultValue="" required>
          <option value="" disabled>{t('Sélectionner')}</option>
          {[5, 4, 3, 2, 1].map(rating => <option key={rating} value={rating}>{rating}/5</option>)}
        </select></label>
        <label className="field field-wide">{t('Votre commentaire')} *<textarea name="comment" rows={4} maxLength={1000} required /></label>
      </div>
      <label className="consent"><input type="checkbox" name="consent" required /> {t('J’accepte la publication de mon nom, de ma note et de mon commentaire après modération.')}</label>
      <button className="button" type="submit">{t('Envoyer mon avis')}</button>
    </form>}
  </section>;
}
