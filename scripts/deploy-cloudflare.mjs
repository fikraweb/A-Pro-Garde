import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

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

async function verify(origin) {
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const [fr, ar] = await Promise.all(['/', '/ar'].map(async path => {
        const response = await fetch(origin + path, { signal: AbortSignal.timeout(10000) });
        return response.ok ? response.text() : '';
      }));
      if (fr.includes('lang="fr-MA"') && ar.includes('lang="ar-MA"')) return;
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
const site = config.vars.SITE_URL || process.env.SITE_URL;
const canonicalOrigin = site ? publicOrigin(site) : '';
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
if (canonicalOrigin) config.vars.SITE_URL = canonicalOrigin;

const temp = mkdtempSync(join(tmpdir(), 'apg-deploy-'));
const output = join(temp, 'wrangler.jsonl');
const deployConfig = '.wrangler-deploy.json';
try {
  writeFileSync(deployConfig, JSON.stringify(config), { flag: 'wx' });
  try {
    wrangler(['d1', 'migrations', 'apply', 'APG_DB', '--remote', '--config', deployConfig], { stdio: 'inherit' });
    execFileSync('npm', ['run', 'cloudflare:deploy', '--', '--config', deployConfig], {
      stdio: 'inherit',
      env: { ...process.env, WRANGLER_OUTPUT_FILE_PATH: output },
    });
  } finally {
    rmSync(deployConfig);
  }
  const entries = readFileSync(output, 'utf8').trim().split('\n').map(line => JSON.parse(line));
  const deployment = entries.findLast(entry => entry.type === 'deploy');
  const workersUrl = deployment?.targets.find(target => /^https:\/\/[^/]+\.workers\.dev\/?$/.test(target));
  const origin = canonicalOrigin || (workersUrl ? publicOrigin(workersUrl) : '');
  if (!origin) throw new Error('Wrangler published the Worker but returned no workers.dev URL. Set SITE_URL for verification.');

  await verify(origin);
  console.log('Cloudflare deployment verified: ' + origin);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### A PRO GARDE\n\n' + origin + '\n');
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
