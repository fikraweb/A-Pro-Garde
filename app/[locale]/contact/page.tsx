import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { ContactForm } from '../../../components/forms';
import { CTA, Eyebrow, Intro } from '../../../components/shared';
import { company } from '../../../lib/company';
import { pageMeta } from '../../../lib/seo';
export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Contact', 'Contactez A PRO GARDE au sujet de vos besoins ou d’une prestation en cours.', '/contact', (await params).locale); }

export default async function Contact({ params }: LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  return <><Intro label={t("Contact")} title={t("Restons en contact.")}><p>{t("Une question sur nos prestations ou une demande en cours ? Écrivez-nous.")}</p></Intro>
    <section className="wrap contact-layout"><aside><Eyebrow>A PRO GARDE</Eyebrow><h2>{t("Échangeons sur vos besoins.")}</h2><dl>
      {company.phone && <><dt>{t("Téléphone")}</dt><dd><a href={'tel:' + company.phone.replace(/\s/g, '')}>{company.phone}</a></dd></>}
      {company.email && <><dt>{t("Email")}</dt><dd><a href={'mailto:' + company.email}>{company.email}</a></dd></>}
      {company.address && <><dt>{t("Adresse")}</dt><dd>{company.address}</dd></>}
      {company.hours && <><dt>{t("Horaires")}</dt><dd>{company.hours}</dd></>}
      {company.whatsapp && <><dt>{t("WhatsApp")}</dt><dd><a href={'https://wa.me/' + company.whatsapp.replace(/\D/g, '')}>{t("Écrire sur WhatsApp")}</a></dd></>}
      {company.address && company.map && <><dt>{t("Localisation")}</dt><dd><a href={company.map}>{t("Voir sur la carte")}</a></dd></>}
    </dl>{company.address && company.mapEmbed.startsWith('https://') && <iframe className="contact-map" title={t("Localisation d’A PRO GARDE")} src={company.mapEmbed} loading="lazy" referrerPolicy="no-referrer" />}
      <CTA locale={locale} muted /></aside><ContactForm locale={locale} /></section>
  </>;
}
