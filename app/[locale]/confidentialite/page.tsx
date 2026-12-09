import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { localPath } from '../../../lib/locale';
import { Intro } from '../../../components/shared';
import { getSiteSettings } from '../../../lib/site-settings';
import { pageMeta } from '../../../lib/seo';
export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Politique de confidentialité', 'Informations sur les données traitées par A PRO GARDE.', '/confidentialite', (await params).locale); }

export default async function Privacy({ params }: LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  const settings = await getSiteSettings();
  return <><Intro label={t("Données personnelles")} title={t("Politique de confidentialité")} /><div className="wrap prose">
    <h2>{t("Demandes de devis et messages")}</h2><p>{t("Les informations saisies dans les formulaires servent à répondre à votre demande, à évaluer votre projet et à assurer le suivi de nos échanges. Elles sont accessibles aux personnes chargées de ce suivi.")}</p>
    <h2>{t('Candidatures et CV')}</h2><p>{t('Les coordonnées et les CV sont utilisés pour traiter les candidatures. Leur accès est réservé aux personnes chargées du recrutement.')}</p>
    <h2>{t('Avis clients')}</h2><p>{t('Après modération, votre nom, votre note et votre commentaire peuvent être affichés publiquement sur le site.')}</p>
    <h2>{t("Vos données et vos droits")}</h2><p>{t("Pour toute question relative à vos données ou pour demander leur rectification ou leur suppression, utilisez")} {settings.email ? <a href={'mailto:' + settings.email}>{settings.email}</a> : <a href={localPath(locale, "/contact")}>{t("le formulaire de contact")}</a>}.</p>
    <h2>{t("Administration")}</h2><p>{t("Un cookie de session est utilisé pour maintenir la connexion à l’espace d’administration.")}</p>
    {settings.privacy ? <><h2>{t("Informations complémentaires")}</h2><p>{settings.privacy}</p></> : <p>{t("Les informations sur le responsable du traitement, la durée de conservation et les destinataires sont à renseigner avant publication.")}</p>}
  </div></>;
}
