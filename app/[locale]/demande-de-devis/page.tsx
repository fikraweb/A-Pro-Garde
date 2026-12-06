import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { QuoteForm } from '../../../components/forms';
import { Intro } from '../../../components/shared';
import { services } from '../../../lib/company';
import { getSiteSettings, whatsappNumber } from '../../../lib/site-settings';
import { pageMeta } from '../../../lib/seo';
export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Demande de devis', 'Décrivez votre projet de gardiennage, de nettoyage ou d’entretien des espaces verts.', '/demande-de-devis', (await params).locale); }

export default async function Quote({ searchParams, params }: { searchParams: Promise<{ service?: string }> } & LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  const { service } = await searchParams;
  const initial = services.find(s => s.slug === service)?.slug;
  const settings = await getSiteSettings();
  const whatsapp = whatsappNumber(settings);
  return <><Intro label={t("Demande de devis")} title={t("Parlons de votre projet.")}><p>{t("Quelques informations sur votre site nous aideront à comprendre vos besoins.")}</p></Intro><div className="wrap form-wrap"><QuoteForm locale={locale} key={initial} initial={initial} whatsapp={whatsapp} /></div></>;
}
