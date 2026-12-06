import Link from 'next/link';
import { Upload } from 'lucide-react';
import { Intro } from '../../../components/shared';
import { getTranslation, localPath, type LocaleProps } from '../../../lib/locale';
import { applicationReference, applicationRoles } from '../../../lib/recruitment';
import { pageMeta } from '../../../lib/seo';

export async function generateMetadata({ params }: LocaleProps) {
  return pageMeta('Recrutement', 'Envoyez votre candidature à A PRO GARDE.', '/recrutement', (await params).locale);
}

export default async function Recruitment({ params, searchParams }: LocaleProps & {
  searchParams: Promise<{ merci?: string; erreur?: string }>;
}) {
  const { locale, t } = getTranslation((await params).locale);
  const { merci, erreur } = await searchParams;
  const success = typeof merci === 'string' && applicationReference.test(merci);
  return <>
    <Intro label={t('Recrutement')} title={t('Rejoignez notre équipe.')}><p>{t('Envoyez votre candidature à A PRO GARDE.')}</p></Intro>
    <section className="wrap recruitment">
      {success ? <div className="contact-form" role="status">
        <strong>{t('Votre candidature a bien été reçue.')}</strong>
        <p>{t('Référence')} <bdi>{merci}</bdi></p>
      </div> : <form className="contact-form" method="post" encType="multipart/form-data" action={'/api/recrutement?lang=' + locale}>
        {erreur && <p className="error" role="alert">{t(erreur === 'fichier' ? 'Ajoutez un CV en PDF de 1 Mo maximum.'
          : erreur === 'limite' ? 'Trop de tentatives. Réessayez dans quelques minutes.' : 'Vérifiez les champs et confirmez votre accord.')}</p>}
        <div className="fields">
          <label className="field">{t('Nom complet')} <input name="name" required autoComplete="name" maxLength={120} /></label>
          <label className="field">{t('Email')} <input name="email" required type="email" dir="ltr" autoComplete="email" maxLength={180} /></label>
          <label className="field">{t('Téléphone')} <input name="phone" type="tel" dir="ltr" autoComplete="tel" maxLength={40} /></label>
          <label className="field">{t('Poste souhaité')} <select name="role" required defaultValue="">
            <option value="" disabled>{t('Choisissez un poste')}</option>
            {applicationRoles.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select></label>
          <label className="field field-wide">{t('Message')} <textarea name="message" rows={4} maxLength={2500} /></label>
          <label className="field field-wide">{t('CV (PDF, 1 Mo maximum)')} <input required name="cv" type="file" accept=".pdf,application/pdf" /></label>
        </div>
        <label className="consent"><input type="checkbox" name="consent" required /> {t('J’accepte que mon CV soit utilisé pour traiter ma candidature.')}</label>
        <Link className="text-link" href={localPath(locale, '/confidentialite')}>{t('Confidentialité')}</Link>
        <div><button className="button" type="submit">{t('Envoyer ma candidature')} <Upload size={16} aria-hidden /></button></div>
      </form>}
    </section>
  </>;
}
