import Link from 'next/link';
import { Download } from 'lucide-react';
import { listApplications } from '../../../lib/application-store';
import { applicationRoles, applicationStatuses } from '../../../lib/recruitment';
import { localPath, translate, type Locale } from '../../../lib/locale';
import { contactFields, getSiteSettings, homeFields } from '../../../lib/site-settings';

export async function Applications({ locale, search, status, updated }: { locale: Locale; search: string; status?: string; updated?: string }) {
  const t = (value: string) => translate(locale, value);
  const rows = await listApplications();
  const term = search.trim().toLowerCase();
  const shown = rows.filter(row => (!status || row.status === status) &&
    (!term || [row.reference, row.name, row.email, row.phone].some(value => value.toLowerCase().includes(term))));
  const dateFormat = new Intl.DateTimeFormat(locale + '-MA', { timeZone: 'Africa/Casablanca' });
  return <>
    <dl className="metrics admin-cv-metrics">
      <div><dt>{t('Total CV')}</dt><dd>{rows.length}</dd></div>
      {applicationStatuses.map(([value, label]) => <div key={value}><dt>{t(label)}</dt><dd>{rows.filter(row => row.status === value).length}</dd></div>)}
    </dl>
    <form className="admin-filters admin-cv-filters" action={localPath(locale, '/admin')}>
      <input type="hidden" name="onglet" value="cv" />
      <label className="field">{t('Recherche')}<input name="q" defaultValue={search} placeholder={t('Nom, email ou référence')} /></label>
      <label className="field">{t('Statut')}<select name="status" defaultValue={status || ''}>
        <option value="">{t('Tous les statuts')}</option>
        {applicationStatuses.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
      </select></label>
      <button className="button">{t('Filtrer')}</button>
    </form>
    {updated && <p role="status">{t('Statut enregistré.')}</p>}
    {!shown.length && <p>{t('Aucune candidature trouvée.')}</p>}
    <div className="admin-requests">{shown.map(row => {
      const details = [
        ['Email', row.email], ['Téléphone', row.phone],
        ['Poste souhaité', t(applicationRoles.find(([value]) => value === row.role)?.[1] || 'Autre poste')],
        ['Message', row.message], ['Fichier', row.filename],
      ];
      return <details key={row.reference} id={row.reference} open={updated === row.reference}>
        <summary><strong><bdi>{row.reference}</bdi> · <bdi>{row.name}</bdi></strong>
          <span>{t(applicationStatuses.find(([value]) => value === row.status)?.[1] || 'Nouveau CV')} · {dateFormat.format(new Date(row.created_at))}</span>
        </summary>
        <dl className="summary">{details.filter(([, value]) => value).map(([label, value]) =>
          <div key={label}><dt>{t(label)}</dt><dd dir="auto">{value}</dd></div>)}</dl>
        <a className="text-link" href={localPath(locale, '/admin/cv/' + row.reference)} download>{t('Télécharger le CV')} <Download size={16} aria-hidden /></a>
        <form className="status-form" method="post" action={localPath(locale, '/admin/cv/statut')}>
          <input type="hidden" name="reference" value={row.reference} />
          <label className="field">{t('Statut de la candidature')}<select name="status" defaultValue={row.status}>
            {applicationStatuses.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select></label>
          <button className="button">{t('Enregistrer')}</button>
        </form>
      </details>;
    })}</div>
  </>;
}

export async function SiteSettings({ locale, saved, invalid }: { locale: Locale; saved: boolean; invalid: boolean }) {
  const t = (value: string) => translate(locale, value);
  const settings = await getSiteSettings();
  return <form className="admin-settings" method="post" action={localPath(locale, '/admin/parametres')}>
    {saved && <p role="status">{t('Paramètres enregistrés.')}</p>}
    {invalid && <p className="error" role="alert">{t('Vérifiez les champs des paramètres.')}</p>}
    <Link className="text-link" href={localPath(locale, '/')}>{t('Voir le site')}</Link>
    {([['Coordonnées et informations légales', contactFields], ['Page d’accueil', homeFields]] as const).map(([title, fields]) =>
      <fieldset key={title} className="contact-form"><legend>{t(title)}</legend>
        <div className="fields">{fields.map(([name, label, type, limit]) =>
          <label key={name} className={type === 'textarea' ? 'field field-wide' : 'field'}>{t(label)}
            {type === 'textarea' ? <textarea name={name} dir="auto" rows={4} maxLength={limit} defaultValue={settings[name]} />
              : <input name={name} dir={type === 'text' ? 'auto' : 'ltr'} type={type} maxLength={limit} defaultValue={settings[name]} />}
          </label>)}</div>
      </fieldset>)}
    <button className="button">{t('Enregistrer les paramètres')}</button>
  </form>;
}
