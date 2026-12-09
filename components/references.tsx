import Image from 'next/image';
import Link from 'next/link';
import { Building2 } from 'lucide-react';
import { localPath, translate, type Locale } from '../lib/locale';
import { clientReviews, references } from '../lib/references';

export function ClientReferences({ locale, preview = false }: { locale: Locale; preview?: boolean }) {
  const t = (value: string) => translate(locale, value);
  return <div className="project-grid reference-grid">
    {references.map(reference => <article key={reference.id} id={preview ? undefined : reference.id}>
      <div className="reference-heading">
        <Building2 size={23} aria-hidden="true" />
        <h3>{preview ? <Link href={localPath(locale, '/realisations#' + reference.id)}><bdi>{reference.name}</bdi></Link> : <bdi>{reference.name}</bdi>}</h3>
      </div>
      {reference.photos?.length ? <div className="reference-photos">
        {(preview ? reference.photos.slice(0, 1) : reference.photos).map(photo => <div className="photo" key={photo.src}>
          <Image src={photo.src} alt={photo.alt[locale]} fill sizes="(max-width: 820px) 90vw, 30vw" unoptimized />
        </div>)}
      </div> : !preview && <p className="reference-note">{t('Photos du site à venir.')}</p>}
    </article>)}
  </div>;
}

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
