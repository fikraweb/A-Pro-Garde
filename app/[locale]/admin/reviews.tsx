import { reviewStatuses, reviewsForModeration } from '../../../lib/client-reviews';
import { localPath, translate, type Locale } from '../../../lib/locale';

export async function Reviews({ locale, saved }: { locale: Locale; saved: boolean }) {
  const t = (text: string) => translate(locale, text);
  const reviews = await reviewsForModeration();
  const labels = { pending: 'En attente', published: 'Publié', hidden: 'Masqué' };
  return <>
    {saved && <p role="status">{t('Statut enregistré.')}</p>}
    {!reviews.length && <p>{t('Aucun avis pour le moment.')}</p>}
    <div className="review-grid">{reviews.map(review => <article className="review-card" key={review.id} id={'avis-' + review.id}>
      <strong><bdi>{review.name}</bdi></strong> · <bdi>{review.rating}/5</bdi>
      <p className="review-text" dir="auto">{review.comment}</p>
      <form className="status-form" method="post" action={localPath(locale, '/admin/avis')}>
        <input type="hidden" name="id" value={review.id} />
        <label className="field">{t('Statut')}<select name="status" defaultValue={review.status}>
          {reviewStatuses.map(status => <option key={status} value={status}>{t(labels[status])}</option>)}
        </select></label>
        <button className="button" type="submit">{t('Enregistrer')}</button>
      </form>
    </article>)}</div>
  </>;
}
