import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { ContactForm } from '../../../components/forms';
import { CTA, Eyebrow, Intro } from '../../../components/shared';
import { getSiteSettings, whatsappNumber } from '../../../lib/site-settings';
import { pageMeta } from '../../../lib/seo';
export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Contact', 'Contactez A PRO GARDE au sujet de vos besoins ou d’une prestation en cours.', '/contact', (await params).locale); }

export default async function Contact({ params }: LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  const settings = await getSiteSettings();
  const whatsapp = whatsappNumber(settings);
  return <><Intro label={t("Contact")} title={t("Restons en contact.")}><p>{t("Une question sur nos prestations ou une demande en cours ? Écrivez-nous.")}</p></Intro>
    <section className="wrap contact-layout"><aside><Eyebrow>A PRO GARDE</Eyebrow><h2>{t("Échangeons sur vos besoins.")}</h2><dl>
      {[settings.phone, settings.phoneSecondary].map((phone, index) => phone && <div key={index}>
        <dt>{t(index === 0 ? 'Téléphone' : 'Téléphone secondaire')}</dt>
        <dd><a href={'tel:' + phone.replace(/[^+\d]/g, '')} dir="ltr">{phone}</a></dd>
      </div>)}
      {settings.email && <><dt>{t("Email")}</dt><dd><a href={'mailto:' + settings.email}>{settings.email}</a></dd></>}
      {settings.address && <><dt>{t("Adresse")}</dt><dd>{settings.address}</dd></>}
      {settings.hours && <><dt>{t("Horaires")}</dt><dd>{settings.hours}</dd></>}
      {whatsapp && <><dt>{t("WhatsApp")}</dt><dd><a href={'https://wa.me/' + whatsapp}>{t("Écrire sur WhatsApp")}</a></dd></>}
      {settings.address && settings.map && <><dt>{t("Localisation")}</dt><dd><a href={settings.map}>{t("Voir sur la carte")}</a></dd></>}
    </dl>{settings.address && settings.mapEmbed.startsWith('https://') && <iframe className="contact-map" title={t("Localisation d’A PRO GARDE")} src={settings.mapEmbed} loading="lazy" referrerPolicy="no-referrer" />}
      <CTA locale={locale} muted /></aside><ContactForm locale={locale} /></section>
  </>;
}
