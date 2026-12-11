import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

function wrangler(args, options = {}) {
  return execFileSync(process.execPath, ['node_modules/wrangler/bin/wrangler.js', ...args], options);
}

function publicOrigin(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be an HTTPS origin, such as https://example.com.');
  }
  return url.origin;
}

async function verify(origin, alias) {
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const [fr, ar] = await Promise.all(['/', '/ar'].map(async path => {
        const response = await fetch(origin + path, { signal: AbortSignal.timeout(10000) });
        return response.ok ? response.text() : '';
      }));
      if (!fr.includes('lang="fr-MA"') || !ar.includes('lang="ar-MA"') ||
          !fr.includes('rel="canonical" href="' + origin + '/"')) throw new Error('Canonical pages not ready');
      if (!alias) return;
      const path = '/ar/contact?verification=1';
      const redirect = await fetch(alias + path, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
      if (redirect.status === 308 && redirect.headers.get('location') === origin + path) return;
    } catch {
      // Allow time for the new deployment to propagate.
    }
    await new Promise(resolve => setTimeout(resolve, 2500));
  }
  throw new Error('The published pages could not be verified at ' + origin);
}

if (!process.env.CLOUDFLARE_API_TOKEN || !process.env.CLOUDFLARE_ACCOUNT_ID) {
  throw new Error('Configure CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in GitHub Actions settings.');
}
const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
const canonicalOrigin = publicOrigin(process.env.SITE_URL || 'https://www.aprogarde.com');
const apexAlias = canonicalOrigin === 'https://www.aprogarde.com' ? 'https://aprogarde.com' : '';
config.routes = [canonicalOrigin, apexAlias].filter(Boolean)
  .map(origin => ({ pattern: new URL(origin).hostname, custom_domain: true }));
const binding = config.d1_databases.find(database => database.binding === 'APG_DB');
const databaseName = binding.database_name;
const findDatabase = () => JSON.parse(wrangler(['d1', 'list', '--json'], {
  encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
})).find(database => database.name === databaseName);

if (!binding.database_id) {
  let database = findDatabase();
  if (!database) {
    wrangler(['d1', 'create', databaseName, '--update-config=false'], { stdio: 'inherit' });
    database = findDatabase();
  }
  if (!database?.uuid) throw new Error('No D1 database ID returned for ' + databaseName);
  binding.database_id = database.uuid;
}
config.keep_vars = true;
config.vars.SITE_URL = canonicalOrigin;

const deployConfig = '.wrangler-deploy.json';
writeFileSync(deployConfig, JSON.stringify(config), { flag: 'wx' });
try {
  wrangler(['d1', 'migrations', 'apply', 'APG_DB', '--remote', '--config', deployConfig], { stdio: 'inherit' });
  execFileSync('npm', ['run', 'cloudflare:deploy', '--', '--config', deployConfig], { stdio: 'inherit' });
} finally {
  rmSync(deployConfig);
}

await verify(canonicalOrigin, apexAlias);
console.log('Cloudflare deployment verified: ' + canonicalOrigin);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### A PRO GARDE\n\n' + canonicalOrigin + '\n');
}
