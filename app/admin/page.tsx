import { Intro } from '../../components/shared';
import { adminConfigured, authenticated } from '../../lib/auth';
import { services } from '../../lib/company';
import { labels, statuses, type Fields } from '../../lib/forms';
import { pageMeta } from '../../lib/seo';
import { requests } from '../../lib/store';

export const dynamic = 'force-dynamic';
export const metadata = pageMeta('Administration', 'Espace de gestion des demandes.', '/admin', false);

type Query = { error?: string; q?: string; status?: string; type?: string; misajour?: string };
export default async function Admin({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  if (!await authenticated()) return <><Intro label="Administration" title="Connexion" /><section className="wrap admin-login">
    {adminConfigured() ? <form method="post" action="/admin/session">
      {query.error && <p className="error" role="alert">{query.error === 'limite' ? 'Trop de tentatives. Réessayez dans quelques minutes.' : 'Identifiants incorrects.'}</p>}
      <div className="field"><label htmlFor="admin-email">Email</label><input id="admin-email" name="email" type="email" required autoComplete="username" /></div>
      <div className="field"><label htmlFor="admin-password">Mot de passe</label><input id="admin-password" name="password" type="password" maxLength={256} required autoComplete="current-password" /></div>
      <button className="button">Se connecter</button>
    </form> : <p>L’accès administrateur doit être configuré dans l’environnement du serveur.</p>}
  </section></>;

  const rows = requests();
  const quotes = rows.filter(row => row.kind === 'devis');
  const search = typeof query.q === 'string' ? query.q.trim().toLocaleLowerCase('fr') : '';
  const filtered = rows.filter(row => (!query.status || row.status === query.status) && (!query.type || row.kind === query.type)
    && (!search || [row.reference, row.fields, row.services].some(value => value.toLocaleLowerCase('fr').includes(search))));
  return <><Intro label="Administration" title="Suivi des demandes" /><section className="wrap admin-body">
    <form method="post" action="/admin/session"><button className="button button-outline" name="action" value="logout">Se déconnecter</button></form>
    <dl className="metrics"><div><dt>Total devis</dt><dd>{quotes.length}</dd></div>{statuses.map(status => <div key={status}><dt>{status}</dt><dd>{quotes.filter(row => row.status === status).length}</dd></div>)}</dl>
    <form className="admin-filters" method="get" action="/admin">
      <div className="field"><label htmlFor="q">Recherche</label><input id="q" name="q" defaultValue={query.q} placeholder="Nom, email ou référence" /></div>
      <div className="field"><label htmlFor="status">Statut</label><select id="status" name="status" defaultValue={query.status || ''}><option value="">Tous les statuts</option>{statuses.map(status => <option key={status}>{status}</option>)}</select></div>
      <div className="field"><label htmlFor="type">Type</label><select id="type" name="type" defaultValue={query.type || ''}><option value="">Tous les types</option><option value="devis">Devis</option><option value="contact">Contact</option></select></div><button className="button">Filtrer</button>
    </form>
    {query.misajour && <p role="status">Statut enregistré.</p>}
    {!filtered.length && <p>Aucune demande trouvée.</p>}
    <div className="admin-requests">{filtered.map(row => {
      const data = JSON.parse(row.fields) as Fields;
      const selected = JSON.parse(row.services) as string[];
      return <details key={row.reference} id={row.reference} open={query.misajour === row.reference}><summary><strong>{row.reference} · {data.name}</strong><span>{row.status} · {new Date(row.created_at).toLocaleDateString('fr-MA', { timeZone: 'Africa/Casablanca' })}</span></summary>
        <dl className="summary">{selected.length > 0 && <div><dt>Expertises</dt><dd>{services.filter(s => selected.includes(s.slug)).map(s => s.title).join(', ')}</dd></div>}{Object.entries(data).filter(([, value]) => value).map(([key, value]) => <div key={key}><dt>{labels[key] || services.find(s => s.slug === key)?.question}</dt><dd>{value}</dd></div>)}</dl>
        <form className="status-form" method="post" action="/admin/statut"><input type="hidden" name="reference" value={row.reference} /><div className="field"><label htmlFor={'status-' + row.reference}>Statut de la demande</label><select id={'status-' + row.reference} name="status" defaultValue={row.status}>{statuses.map(status => <option key={status}>{status}</option>)}</select></div><button className="button">Enregistrer</button></form>
      </details>;
    })}</div>
  </section></>;
}
