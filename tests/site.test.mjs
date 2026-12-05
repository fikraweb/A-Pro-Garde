import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

const directory = mkdtempSync(join(tmpdir(), 'apg-test-'));
const password = randomBytes(24).toString('hex');
const salt = randomBytes(16).toString('hex');
const email = 'admin@example.test';
let origin, port, server, browser;
let output = '';

async function start() {
  output = '';
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    env: { ...process.env, SITE_URL: origin, APG_DATABASE_PATH: join(directory, 'test.sqlite'), ADMIN_EMAIL: email,
      ADMIN_PASSWORD_HASH: salt + ':' + scryptSync(password, salt, 64).toString('hex'), RESEND_API_KEY: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { output += chunk; });
  server.stderr.on('data', chunk => { output += chunk; });
  for (let attempt = 0; attempt < 70; attempt++) {
    try { if ((await fetch(origin)).ok) return; } catch {}
    if (server.exitCode !== null) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error('Le serveur ne répond pas. ' + output);
}
async function stop() {
  if (server && server.exitCode === null && server.signalCode === null) {
    const closed = once(server, 'exit');
    server.kill();
    await closed;
  }
}
before(async () => {
  const picker = createServer().listen(0, '127.0.0.1');
  await once(picker, 'listening');
  port = picker.address().port;
  await new Promise((resolve, reject) => picker.close(error => error ? reject(error) : resolve()));
  origin = 'http://127.0.0.1:' + port;
  await start();
  browser = await chromium.launch({ executablePath: process.env.APG_CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined) });
});
after(async () => {
  await browser?.close();
  await stop();
  rmSync(directory, { recursive: true, force: true });
});

test('Pages, navigation, images, disponibilité mobile et liens internes', async () => {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const routes = ['/', '/a-propos', '/services', '/services/gardiennage', '/services/nettoyage', '/services/jardinage',
    '/realisations', '/demande-de-devis', '/contact', '/confidentialite', '/mentions-legales', '/admin'];
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      assert.equal((await page.goto(origin + route)).status(), 200, route);
      assert.equal(await page.locator('h1').count(), 1, route);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route + ' à ' + width);
      const images = await page.locator('main img').evaluateAll(async items => {
        await Promise.all(items.map(img => { img.loading = 'eager'; return img.decode(); }));
        return items.every(img => img.naturalWidth > 0 && img.hasAttribute('alt'));
      });
      assert.ok(images, route);
      const links = await page.locator('a[href^="/"]').evaluateAll(items => items.map(item => new URL(item.href).pathname));
      assert.ok(links.every(link => routes.includes(link)), route);
    }
  }
  await page.goto(origin);
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await page.getByRole('button', { name: 'Expertises' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Jardinage & espaces verts' }).click();
  await page.waitForURL('**/services/jardinage');
  await page.getByText('La fréquence change-t-elle selon la saison ?').click();
  assert.ok(await page.getByText('Le planning peut évoluer', { exact: false }).isVisible());
  if (process.env.APG_QA_SCREENSHOTS) {
    await page.goto(origin);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: '/tmp/apg-mobile.png' });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.screenshot({ path: '/tmp/apg-desktop.png' });
  }
  assert.deepEqual(errors, []);
  await page.close();
});

test('Devis et contact en navigateur, administration et persistance après redémarrage', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(origin + '/demande-de-devis?service=gardiennage');
  assert.equal(await page.getByRole('button', { name: 'Gardiennage' }).getAttribute('aria-pressed'), 'true');
  await page.getByLabel('Plusieurs services').check();
  await page.getByRole('button', { name: 'Nettoyage' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  assert.ok(await page.getByText('Ce champ est requis.').first().isVisible());
  await page.getByLabel(/Type de client/).selectOption('Entreprise');
  await page.getByLabel(/Entreprise ou organisme/).fill('Société Test');
  await page.getByLabel(/Type de bâtiment/).fill('Bureaux');
  await page.getByLabel(/Ville/).fill('Casablanca');
  await page.getByLabel(/Adresse du site/).fill('Adresse de test');
  await page.getByLabel(/Surface approximative/).fill('210.5');
  await page.getByLabel(/Fréquence/).selectOption('Hebdomadaire');
  await page.getByLabel(/Date de début/).fill('2027-01-11');
  await page.getByLabel(/Description détaillée/).fill('Entretien régulier et contrôle des accès.');
  await page.getByLabel(/Quels accès/).fill('Entrée principale');
  await page.getByLabel(/Quelles surfaces/).fill('Salle de réunion');
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByLabel(/Nom complet/).fill('Test Navigation');
  await page.getByLabel(/Téléphone/).fill('+212 600 000 001');
  await page.getByLabel(/^Email/).fill('client@example.test');
  await page.getByLabel(/Mode de contact/).selectOption('Téléphone');
  await page.getByRole('button', { name: 'Continuer' }).click();
  assert.ok(await page.getByText('Société Test').isVisible());
  await page.getByRole('button', { name: 'Retour' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click();
  const receipt = await page.getByRole('status').getByText(/APG-[A-F0-9]{16}/).innerText();
  await page.goto(origin + '/contact');
  await page.getByLabel(/Nom complet/).fill('Autre Test');
  await page.getByLabel(/^Email/).fill('contact@example.test');
  await page.getByLabel(/Votre message/).fill('Demande de renseignement.');
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
  assert.match(await page.getByRole('status').innerText(), /MSG-[A-F0-9]{16}/);
  await page.goto(origin + '/admin');
  assert.ok(await page.getByRole('heading', { name: 'Connexion' }).isVisible());
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mot de passe').fill('incorrect');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  assert.match(await page.getByText('Identifiants incorrects.').innerText(), /Identifiants incorrects/);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mot de passe').fill(password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.getByRole('heading', { name: 'Suivi des demandes' }).waitFor();
  await page.getByText(receipt, { exact: false }).click();
  const detail = page.locator('details').filter({ hasText: receipt });
  await detail.getByLabel('Statut de la demande').selectOption('En cours');
  await detail.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('status').getByText('Statut enregistré.').waitFor();
  await stop();
  await start();
  await page.goto(origin + '/admin');
  await page.getByLabel('Recherche').fill('Test Navigation');
  await page.getByLabel('Statut', { exact: true }).selectOption('En cours');
  await page.getByRole('button', { name: 'Filtrer' }).click();
  await page.getByText(receipt, { exact: false }).waitFor();
  assert.ok(await page.getByText('En cours ·', { exact: false }).isVisible());
  assert.equal(await page.getByText('Autre Test', { exact: false }).count(), 0);
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await page.getByRole('heading', { name: 'Connexion' }).waitFor();
  await page.close();
});

test('Validation serveur, idempotence, restriction admin et SEO technique', async () => {
  const payload = { key: randomUUID(), fields: { name: 'Test API', email: 'test@example.test', message: 'Vérifier les envois simultanés.' } };
  const send = (body, headers = {}) => fetch(origin + '/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const responses = await Promise.all([send(payload), send(payload)]);
  assert.deepEqual(responses.map(response => response.status).sort(), [200, 201]);
  const [first, second] = await Promise.all(responses.map(response => response.json()));
  assert.equal(first.reference, second.reference);
  assert.equal((await send({ ...payload, fields: { ...payload.fields, message: 'Une autre demande.' } })).status, 409);
  assert.equal((await send({ key: randomUUID(), fields: { email: 'incorrect' } })).status, 422);
  assert.equal((await send({ ...payload, key: randomUUID() }, { Origin: 'https://example.test' })).status, 403);
  assert.equal((await fetch(origin + '/admin/statut', { method: 'POST' })).status, 403);
  assert.equal((await fetch(origin + '/services/inconnu')).status, 404);
  assert.match(await (await fetch(origin + '/robots.txt')).text(), /Disallow: \/admin/);
  assert.match(await (await fetch(origin + '/sitemap.xml')).text(), /<loc>http:\/\/127\.0\.0\.1:\d+\/services\/gardiennage<\/loc>/);
  assert.match(await (await fetch(origin)).text(), /application\/ld\+json/);
});
