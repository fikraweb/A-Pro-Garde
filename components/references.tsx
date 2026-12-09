import { translate, type Locale } from '../lib/locale';
import { clientReviews } from '../lib/references';

export { ClientReferences } from './reference-carousel';

export function ClientReviews({ locale }: { locale: Locale }) {
  const t = (value: string) => translate(locale, value);
  return <section className="wrap client-reviews" id="avis-clients" aria-labelledby="client-reviews-title">
    <h2 id="client-reviews-title">{t('Avis clients')}</h2>
    {clientReviews.length ? <div className="review-grid">
      {clientReviews.map(review => <figure key={review.author + review.quote.fr}>
        {review.rating !== undefined && <p>{t('Note')} <bdi>{review.rating}/5</bdi></p>}
        <blockquote>{review.quote[locale]}</blockquote>
        <figcaption><bdi>{review.author}</bdi></figcaption>
      </figure>)}
    </div> : <p>{t('Les avis clients seront publiés ici.')}</p>}
  </section>;
}
