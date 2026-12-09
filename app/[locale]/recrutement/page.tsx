import Link from 'next/link';
import Image from 'next/image';
import { ArrowDown, Check, Upload } from 'lucide-react';
import { CvInput } from '../../../components/cv-input';
import { applicationExists } from '../../../lib/application-store';
import { Eyebrow } from '../../../components/shared';
import { getTranslation, localPath, type LocaleProps } from '../../../lib/locale';
import { applicationReference, applicationRoles } from '../../../lib/recruitment';
import { services } from '../../../lib/company';
import { pageMeta } from '../../../lib/seo';

export async function generateMetadata({ params }: LocaleProps) {
  return pageMeta('Recrutement', 'Envoyez votre candidature à A PRO GARDE.', '/recrutement', (await params).locale);
}

export default async function Recruitment({ params, searchParams }: LocaleProps & {
  searchParams: Promise<{ merci?: string; erreur?: string }>;
}) {
  const { locale, t } = getTranslation((await params).locale);
  const { merci, erreur } = await searchParams;
  const success = typeof merci === 'string' && applicationReference.test(merci) && await applicationExists(merci);
  return <div className="recruit-page">
    <header className="recruit-hero">
      <div className="recruit-backdrop"><Image src="/images/hero-campus.webp" alt="" fill sizes="100vw" unoptimized preload /></div>
      <div className="wrap recruit-hero-copy">
        <Eyebrow>{t('Recrutement')}</Eyebrow>
        <h1>{t('Rejoignez notre équipe.')}</h1>
        <p>{t('Envoyez votre candidature à A PRO GARDE.')}</p>
        <a className="button" href="#candidature">{t(success ? 'Voir ma confirmation' : 'Déposer mon CV')} <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
    </header>
    <section className="wrap recruitment" id="candidature" aria-labelledby="candidature-title">
      <aside className="recruit-intro">
        <Eyebrow>{t('Candidature spontanée')}</Eyebrow>
        <h2 id="candidature-title">{t('Votre candidature')}</h2>
        <ul className="recruit-services">
          {services.map(service => <li key={service.slug}>
            <div className="photo"><Image src={service.image} alt="" fill sizes="88px" unoptimized /></div>
            <span>{t(service.title)}</span>
          </li>)}
        </ul>
      </aside>
      {success ? <div className="contact-form recruit-form" role="status">
        <Check size={28} aria-hidden="true" />
        <h3>{t('Votre candidature a bien été reçue.')}</h3>
        <p>{t('Référence')} <bdi>{merci}</bdi></p>
      </div> : <form className="contact-form recruit-form" method="post" encType="multipart/form-data" action={'/api/recrutement?lang=' + locale}>
        {erreur && <p className="error" role="alert">{t(erreur === 'fichier' ? 'Ajoutez un CV en PDF de 10 Mo maximum.'
          : erreur === 'limite' ? 'Trop de tentatives. Réessayez dans quelques minutes.'
          : erreur === 'service' ? 'L’envoi est momentanément indisponible. Réessayez.' : 'Vérifiez les champs et confirmez votre accord.')}</p>}
        <div className="fields">
          <label className="field">{t('Nom complet')} <input name="name" required autoComplete="name" maxLength={120} /></label>
          <label className="field">{t('Email')} <input name="email" required type="email" dir="ltr" autoComplete="email" maxLength={180} /></label>
          <label className="field">{t('Téléphone')} <input name="phone" type="tel" dir="ltr" autoComplete="tel" maxLength={40} /></label>
          <label className="field">{t('Poste souhaité')} <select name="role" required defaultValue="">
            <option value="" disabled>{t('Choisissez un poste')}</option>
            {applicationRoles.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select></label>
          <label className="field field-wide">{t('Message')} <textarea name="message" rows={4} maxLength={2500} /></label>
          <CvInput label={t('CV (PDF, 10 Mo maximum)')} invalid={t('Ajoutez un CV en PDF de 10 Mo maximum.')} />
        </div>
        <label className="consent"><input type="checkbox" name="consent" required /> {t('J’accepte que mon CV soit utilisé pour traiter ma candidature.')}</label>
        <Link className="text-link" href={localPath(locale, '/confidentialite')}>{t('Confidentialité')}</Link>
        <div><button className="button" type="submit">{t('Envoyer ma candidature')} <Upload size={16} aria-hidden /></button></div>
      </form>}
    </section>
  </div>;
}
