import { company } from '../../../lib/company';
import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { localPath } from '../../../lib/locale';
import { Intro } from '../../../components/shared';
import { getSiteSettings } from '../../../lib/site-settings';
import { pageMeta } from '../../../lib/seo';
export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Mentions légales', 'Informations relatives à l’éditeur du site A PRO GARDE.', '/mentions-legales', (await params).locale); }

export default async function Legal({ params }: LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  const settings = await getSiteSettings();
  return <><Intro label={t("Informations juridiques")} title={t("Mentions légales")} /><div className="wrap prose">
    <h2>{t("Éditeur du site")}</h2><p>{company.name}</p>{settings.address && <p>{settings.address}</p>}
    <p>{settings.legal || t('Informations d’immatriculation, responsable de publication et hébergeur à renseigner avant publication.')}</p>
    <h2>{t("Contact")}</h2><p><a href={localPath(locale, "/contact")}>{t("Contacter A PRO GARDE")}</a></p>
    <h2>{t("Visuels et réalisations")}</h2><p>{t("Les visuels sont des illustrations. Les exemples de prestations présentés dans les réalisations sont des cas de démonstration.")}</p>
  </div></>;
}
