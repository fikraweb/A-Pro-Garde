import Link from 'next/link';
import { Applications, SiteSettings } from './sections';
import { getTranslation, type LocaleProps } from '../../../lib/locale';
import { localPath } from '../../../lib/locale';
import { Intro } from '../../../components/shared';
import { adminConfigured, authenticated } from '../../../lib/auth';
import { services } from '../../../lib/company';
import { labels, statuses, type Fields } from '../../../lib/forms';
import { pageMeta } from '../../../lib/seo';
import { requests } from '../../../lib/store';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: LocaleProps) { return pageMeta('Administration', 'Espace de gestion des demandes.', '/admin', (await params).locale, false); }

type Query = { error?: string; q?: string; status?: string; type?: string; misajour?: string; onglet?: string; enregistre?: string; invalide?: string };
export default async function Admin({ searchParams, params }: { searchParams: Promise<Query> } & LocaleProps) {
  const { locale, t } = getTranslation((await params).locale);
  const query = await searchParams;
  if (!await authenticated()) return <><Intro label={t("Administration")} title={t("Connexion")} /><section className="wrap admin-login">
    {adminConfigured() ? <form method="post" action={localPath(locale, "/admin/session")}>
      {query.error && <p className="error" role="alert">{t(query.error === 'limite' ? 'Trop de tentatives. Réessayez dans quelques minutes.' : 'Identifiants incorrects.')}</p>}
      <div className="field"><label htmlFor="admin-email">{t("Email")}</label><input dir="ltr" id="admin-email" name="email" type="email" required autoComplete="username" /></div>
      <div className="field"><label htmlFor="admin-password">{t("Mot de passe")}</label><input id="admin-password" name="password" type="password" maxLength={256} required autoComplete="current-password" /></div>
      <button className="button">{t("Se connecter")}</button>
    </form> : <p>{t("L’accès administrateur doit être configuré dans l’environnement du serveur.")}</p>}
  </section></>;

  const tab = query.onglet === 'cv' || query.onglet === 'parametres' ? query.onglet : 'demandes';
  const tabs = [['demandes', 'Suivi des demandes'], ['cv', 'Candidatures et CV'], ['parametres', 'Paramètres du site']] as const;
  const dashboardNav = <div className="admin-toolbar">
    <nav aria-label={t('Administration')}>
      {tabs.map(([key, label]) => <Link key={key} href={localPath(locale, '/admin' + (key === 'demandes' ? '' : '?onglet=' + key))}
        aria-current={key === tab ? 'page' : undefined}>{t(label)}</Link>)}
    </nav>
    <form method="post" action={localPath(locale, '/admin/session')}><button className="button button-outline" name="action" value="logout">{t('Se déconnecter')}</button></form>
  </div>;
  if (tab !== 'demandes') return <><Intro label={t('Administration')} title={t(tab === 'cv' ? 'Candidatures et CV' : 'Paramètres du site')} />
    <section className="wrap admin-body">
      {dashboardNav}
      {tab === 'cv' ? <Applications locale={locale} search={typeof query.q === 'string' ? query.q : ''} status={query.status} updated={query.misajour} />
        : <SiteSettings locale={locale} saved={query.enregistre === '1'} invalid={query.invalide === '1'} />}
    </section></>;

  const rows = await requests();
  const quotes = rows.filter(row => row.kind === 'devis');
  const search = typeof query.q === 'string' ? query.q.trim().toLocaleLowerCase('fr') : '';
  const filtered = rows.filter(row => (!query.status || row.status === query.status) && (!query.type || row.kind === query.type)
    && (!search || [row.reference, row.fields, row.services].some(value => value.toLocaleLowerCase('fr').includes(search))));
  return <><Intro label={t("Administration")} title={t("Suivi des demandes")} /><section className="wrap admin-body">
    {dashboardNav}
    <dl className="metrics"><div><dt>{t("Total devis")}</dt><dd>{quotes.length}</dd></div>{statuses.map(status => <div key={status}><dt>{t(status)}</dt><dd>{quotes.filter(row => row.status === status).length}</dd></div>)}</dl>
    <form className="admin-filters" method="get" action={localPath(locale, "/admin")}>
      <div className="field"><label htmlFor="q">{t("Recherche")}</label><input id="q" name="q" defaultValue={query.q} placeholder={t("Nom, email ou référence")} /></div>
      <div className="field"><label htmlFor="status">{t("Statut")}</label><select id="status" name="status" defaultValue={query.status || ''}><option value="">{t("Tous les statuts")}</option>{statuses.map(status => <option key={status} value={status}>{t(status)}</option>)}</select></div>
      <div className="field"><label htmlFor="type">{t("Type")}</label><select id="type" name="type" defaultValue={query.type || ''}><option value="">{t("Tous les types")}</option><option value="devis">{t("Devis")}</option><option value="contact">{t("Contact")}</option></select></div><button className="button">{t("Filtrer")}</button>
    </form>
    {query.misajour && <p role="status">{t("Statut enregistré.")}</p>}
    {!filtered.length && <p>{t("Aucune demande trouvée.")}</p>}
    <div className="admin-requests">{filtered.map(row => {
      const data = JSON.parse(row.fields) as Fields;
      const selected = JSON.parse(row.services) as string[];
      return <details key={row.reference} id={row.reference} open={query.misajour === row.reference}><summary><strong><bdi>{row.reference}</bdi> · <bdi>{data.name}</bdi></strong><span>{t(row.status)} · {new Date(row.created_at).toLocaleDateString(locale + '-MA', { timeZone: 'Africa/Casablanca' })}</span></summary>
        <dl className="summary">{selected.length > 0 && <div><dt>{t("Expertises")}</dt><dd>{services.filter(s => selected.includes(s.slug)).map(s => t(s.title)).join(locale === 'ar' ? '، ' : ', ')}</dd></div>}{Object.entries(data).filter(([, value]) => value).map(([key, value]) => <div key={key}><dt>{t(labels[key] || services.find(s => s.slug === key)?.question || key)}</dt><dd dir="auto">{['clientType', 'frequency', 'method'].includes(key) ? t(value) : value}</dd></div>)}</dl>
        <form className="status-form" method="post" action={localPath(locale, "/admin/statut")}><input type="hidden" name="reference" value={row.reference} /><div className="field"><label htmlFor={'status-' + row.reference}>{t("Statut de la demande")}</label><select id={'status-' + row.reference} name="status" defaultValue={row.status}>{statuses.map(status => <option key={status} value={status}>{t(status)}</option>)}</select></div><button className="button">{t("Enregistrer")}</button></form>
      </details>;
    })}</div>
  </section></>;
}
