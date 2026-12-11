import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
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
const workers = process.env.APG_TEST_TARGET === 'workers';
const wrangler = 'node_modules/wrangler/bin/wrangler.js';
const persist = join(directory, 'workers-state');
let origin, port, server, browser;
let output = '';

async function start() {
  output = '';
  const variables = { SITE_URL: origin,
    ADMIN_PASSWORD_HASH: salt + ':' + scryptSync(password, salt, 64).toString('hex'), RESEND_API_KEY: '' };
  const args = workers
    ? [wrangler, 'dev', '--local', '--ip', '127.0.0.1', '--port', String(port), '--persist-to', persist,
      ...Object.entries(variables).flatMap(([name, value]) => ['--var', name + ':' + value])]
    : ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)];
  server = spawn(process.execPath, args, {
    env: { ...process.env, ...variables, CI: '1', WRANGLER_SEND_METRICS: 'false', APG_DATABASE_PATH: join(directory, 'test.sqlite') },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: workers,
  });
  server.stdout.on('data', chunk => { output += chunk; });
  server.stderr.on('data', chunk => { output += chunk; });
  for (let attempt = 0; attempt < 150; attempt++) {
    try { if ((await fetch(origin)).ok) return; } catch {}
    if (server.exitCode !== null) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error('Le serveur ne répond pas. ' + output);
}
async function stop() {
  if (server && server.exitCode === null && server.signalCode === null) {
    const child = server;
    const closed = once(child, 'exit');
    const signal = name => {
      try {
        if (workers) process.kill(-child.pid, name);
        else child.kill(name);
      } catch (error) {
        if (error.code !== 'ESRCH') throw error;
      }
    };
    const timeout = setTimeout(() => signal('SIGKILL'), 2000);
    signal('SIGTERM');
    try { await closed; } finally { clearTimeout(timeout); }
  }
}
before(async () => {
  const picker = createServer().listen(0, '127.0.0.1');
  await once(picker, 'listening');
  port = picker.address().port;
  await new Promise((resolve, reject) => picker.close(error => error ? reject(error) : resolve()));
  origin = 'http://127.0.0.1:' + port;
  if (workers) execFileSync(process.execPath, [wrangler, 'd1', 'migrations', 'apply', 'APG_DB', '--local', '--persist-to', persist], {
    env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' }, stdio: 'pipe',
  });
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
    '/realisations', '/recrutement', '/demande-de-devis', '/contact', '/confidentialite', '/mentions-legales', '/admin'];
  const localizedRoutes = [...routes, ...routes.map(route => route === '/' ? '/ar' : '/ar' + route)];
  for (const width of [1440, 821, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of localizedRoutes) {
      assert.equal((await page.goto(origin + route)).status(), 200, route);
      assert.equal(await page.locator('h1').count(), 1, route);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route + ' à ' + width);
      const images = await page.locator('main img').evaluateAll(async items => {
        const loaded = await Promise.all(items.map(async img => {
          const copy = new Image();
          copy.src = img.currentSrc || img.src;
          await copy.decode();
          return copy.naturalWidth > 0 && img.hasAttribute('alt');
        }));
        return loaded.every(Boolean);
      });
      assert.ok(images, route);
      const links = await page.locator('a[href^="/"]').evaluateAll(items => items.map(item => new URL(item.href).pathname));
      assert.ok(links.every(link => localizedRoutes.includes(link)), route);
    }
  }
  await page.goto(origin);
  const servicePhotos = page.locator('#expertises .service-image img');
  assert.equal(await servicePhotos.count(), 3);
  const photos = await servicePhotos.evaluateAll(async images => Promise.all(images.map(async image => {
    image.loading = 'eager';
    await image.decode();
    const { width, height } = image.getBoundingClientRect();
    return width > 0 && height > 0 && image.naturalWidth > 0;
  })));
  assert.ok(photos.every(Boolean));
  await page.goto(origin + '/contact');
  for (const phone of ['0667775010', '0670736284']) {
    assert.equal(await page.locator('main').getByRole('link', { name: phone }).getAttribute('href'), 'tel:' + phone);
  }
  await page.goto(origin);
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await page.getByRole('button', { name: 'Expertises' }).click();
  await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Jardinage & espaces verts' }).focus();
  await page.keyboard.press('Escape');
  assert.ok(await page.getByRole('button', { name: 'Expertises' }).evaluate(button => button === document.activeElement));
  await page.keyboard.press('Escape');
  assert.ok(await page.getByRole('button', { name: 'Ouvrir le menu' }).evaluate(button => button === document.activeElement));
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await page.getByRole('button', { name: 'Expertises' }).click();
  await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Jardinage & espaces verts' }).click();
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

test('Les trois boutons du hero restent visibles sans défilement', async () => {
  const page = await browser.newPage();
  try {
    for (const viewport of [{ width: 1366, height: 633 }, { width: 320, height: 568 }]) {
      await page.setViewportSize(viewport);
      for (const path of ['/', '/ar']) {
        await page.goto(origin + path);
        await page.evaluate(() => document.fonts.ready);
        const buttons = page.locator('.hero-actions a:visible');
        assert.equal(await buttons.count(), 3);
        const recruitment = page.getByRole('link', { name: path === '/' ? 'Déposer mon CV' : 'إيداع سيرتي الذاتية' });
        assert.equal(await recruitment.getAttribute('href'), (path === '/' ? '' : path) + '/recrutement#candidature');
        const visible = await buttons.evaluateAll(links => links.every(link => {
          const { top, bottom, left, right } = link.getBoundingClientRect();
          return top >= 0 && bottom <= innerHeight && left >= 0 && right <= innerWidth;
        }));
        assert.ok(visible, path + ' à ' + viewport.width + '×' + viewport.height);
      }
    }
  } finally {
    await page.close();
  }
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
  const whatsappLink = new URL(await page.getByRole('link', { name: 'Envoyer par WhatsApp' }).getAttribute('href'));
  assert.equal(whatsappLink.origin + whatsappLink.pathname, 'https://wa.me/212667775010');
  const message = whatsappLink.searchParams.get('text');
  for (const value of [receipt, 'Gardiennage', 'Nettoyage', 'Société Test', 'Casablanca', 'Entretien régulier', 'client@example.test']) {
    assert.ok(message.includes(value), value);
  }
  await page.goto(origin + '/contact');
  await page.getByLabel(/Nom complet/).fill('Autre Test');
  await page.getByLabel(/^Email/).fill('contact@example.test');
  await page.getByLabel(/Votre message/).fill('Demande de renseignement.');
  const attempts = [];
  const contactRoute = async route => {
    attempts.push(route.request().postDataJSON().key);
    if (attempts.length === 1) return route.fulfill({ status: 503, json: { error: 'L’envoi est momentanément indisponible. Réessayez.' } });
    if (attempts.length === 2) return route.fulfill({ status: 409, json: { error: 'Cette référence correspond à une demande différente.' } });
    return route.continue();
  };
  await page.route('**/api/contact', contactRoute);
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
  await page.getByRole('alert').getByText(/momentanément indisponible/).waitFor();
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
  await page.getByRole('alert').getByText(/Les informations ont changé/).waitFor();
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
  assert.match(await page.getByRole('status').innerText(), /MSG-[A-F0-9]{16}/);
  assert.equal(attempts[0], attempts[1]);
  assert.notEqual(attempts[1], attempts[2]);
  await page.unroute('**/api/contact', contactRoute);
  await page.goto(origin + '/admin');
  assert.ok(await page.getByRole('heading', { name: 'Connexion' }).isVisible());
  assert.equal(await page.locator('.admin-login input[type=email]').count(), 0);
  await page.getByLabel('Mot de passe').fill('incorrect');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  assert.match(await page.getByText('Mot de passe incorrect.').innerText(), /Mot de passe incorrect/);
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
  const homeHtml = await (await fetch(origin)).text();
  assert.match(homeHtml, /<title>A PRO GARDE \| Gardiennage, nettoyage et jardinage au Maroc<\/title>/);
  assert.match(homeHtml, /"@type":"WebSite","@id":"[^"]+#website","name":"A PRO GARDE"/);
  assert.ok(homeHtml.toLowerCase().includes('hreflang="x-default" href="' + origin + '/"'));
  assert.ok(homeHtml.includes('property="og:image" content="' + origin + '/images/partage-apg.jpg"'));
  assert.equal((await fetch(origin + '/images/partage-apg.jpg')).status, 200);
  const serviceHtml = await (await fetch(origin + '/ar/services/jardinage')).text();
  assert.match(serviceHtml, /صيانة المساحات الخضراء في المغرب/);
  assert.match(serviceHtml, /"@type":"BreadcrumbList"/);
  assert.match(await (await fetch(origin)).text(), /application\/ld\+json/);
});

test('Version arabe, navigation bilingue et devis RTL', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const routes = ['/ar', '/ar/a-propos', '/ar/services', '/ar/services/gardiennage', '/ar/services/nettoyage',
    '/ar/services/jardinage', '/ar/realisations', '/ar/recrutement', '/ar/demande-de-devis', '/ar/contact', '/ar/confidentialite',
    '/ar/mentions-legales', '/ar/admin'];
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of routes) {
      assert.equal((await page.goto(origin + route)).status(), 200, route);
      assert.equal(await page.locator('html').getAttribute('lang'), 'ar-MA');
      assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
      assert.match(await page.locator('h1').innerText(), /[\u0600-\u06ff]/);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route + ' à ' + width);
    }
  }
  assert.equal((await page.goto(origin + '/ar/services/inconnu')).status(), 404);
  assert.equal(await page.locator('h1').innerText(), 'هذه الصفحة غير موجودة.');
  await page.goto(origin + '/services/jardinage');
  await page.getByRole('link', { name: 'العربية' }).click();
  await page.waitForURL('**/ar/services/jardinage');
  await page.locator('main').getByRole('link', { name: 'اطلبوا عرض سعر' }).first().click();
  await page.waitForURL('**/ar/demande-de-devis?service=jardinage');
  assert.equal(await page.getByRole('button', { name: 'البستنة' }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'متابعة' }).click();
  await page.getByRole('button', { name: 'متابعة' }).click();
  assert.ok(await page.getByText('هذا الحقل إلزامي.').first().isVisible());
  await page.getByLabel(/نوع العميل/).selectOption({ label: 'فرد' });
  await page.getByLabel(/نوع المبنى/).fill('حديقة');
  await page.getByLabel(/المدينة/).fill('الرباط');
  await page.getByLabel(/المساحة التقريبية/).fill('١٢٥٫٥');
  await page.getByLabel(/الوتيرة المطلوبة/).selectOption({ label: 'أسبوعيًا' });
  await page.getByLabel(/وصف مفصل/).fill('صيانة حديقة');
  await page.getByRole('button', { name: 'متابعة' }).click();
  await page.getByLabel(/الاسم الكامل/).fill('اختبار');
  await page.getByLabel(/الهاتف/).fill('٠٦٠٠٠٠٠٠٠٠');
  await page.getByLabel(/البريد الإلكتروني/, { exact: false }).fill('arabic@example.test');
  await page.getByLabel(/وسيلة التواصل/).selectOption({ label: 'الهاتف' });
  await page.getByRole('button', { name: 'متابعة' }).click();
  assert.ok(await page.getByText('أسبوعيًا', { exact: true }).isVisible());
  await page.getByRole('button', { name: 'إرسال الطلب' }).click();
  assert.match(await page.getByRole('status').innerText(), /APG-[A-F0-9]{16}/);
  await page.getByRole('link', { name: 'Français' }).click();
  await page.waitForURL('**/demande-de-devis?service=jardinage');
  assert.equal(await page.locator('html').getAttribute('lang'), 'fr-MA');
  const arabic = await fetch(origin + '/ar/services/jardinage');
  const arabicHtml = await arabic.text();
  assert.match(arabicHtml, /<link rel="canonical" href="[^"]+\/ar\/services\/jardinage"/);
  assert.match(arabicHtml, /hreflang="fr-MA"/i);
  await page.goto(origin + '/ar/contact');
  await page.getByLabel(/الاسم الكامل/).fill('اختبار التواصل');
  await page.getByLabel(/البريد الإلكتروني/).fill('arabic-contact@example.test');
  await page.getByLabel(/رسالتكم/).fill('أرغب في الاستفسار عن الخدمة.');
  await page.getByRole('button', { name: 'إرسال الرسالة' }).click();
  assert.match(await page.getByRole('status').innerText(), /MSG-[A-F0-9]{16}/);
  await page.goto(origin + '/ar/admin');
  await page.getByLabel('كلمة المرور').fill(password);
  await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
  await page.waitForURL('**/ar/admin');
  await page.getByRole('heading', { name: 'متابعة الطلبات' }).waitFor();
  const card = page.locator('details').filter({ hasText: 'اختبار التواصل' });
  await card.locator('summary').click();
  await card.getByLabel('حالة الطلب').selectOption({ label: 'قيد المعالجة' });
  await card.getByRole('button', { name: 'حفظ' }).click();
  await page.getByText('تم حفظ الحالة.').waitFor();
  assert.equal(new URL(page.url()).pathname, '/ar/admin');
  await page.getByRole('button', { name: 'تسجيل الخروج' }).click();
  await page.getByRole('heading', { name: 'تسجيل الدخول' }).waitFor();
  assert.deepEqual(errors, []);
  await page.close();
});

test('Candidature PDF privée et paramètres appliqués au site', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    const compactPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n');
    const limit = 10 * 1024 * 1024;
    const pdf = Buffer.concat([compactPdf, Buffer.alloc(limit - compactPdf.length, 32)]);
    const sendFile = async (bytes, originHeader = origin) => {
      const form = new FormData();
      for (const [name, value] of Object.entries({
        name: 'Candidat Démo', email: 'candidat@example.test', phone: '+212 600 000 009',
        role: 'gardiennage', message: 'Disponible dès janvier.', consent: 'on',
      })) form.set(name, value);
      form.set('cv', new Blob([bytes], { type: 'application/pdf' }), 'candidature.pdf');
      return fetch(origin + '/api/recrutement', { method: 'POST', body: form, headers: { Origin: originHeader }, redirect: 'manual' });
    };
    assert.equal((await sendFile(Buffer.from('Not a PDF'))).headers.get('location'), '/recrutement?erreur=fichier#candidature');
    assert.equal((await sendFile(Buffer.concat([pdf, Buffer.of(32)]))).headers.get('location'), '/recrutement?erreur=fichier#candidature');
    assert.equal((await sendFile(pdf, 'https://other.example')).status, 403);
    await page.goto(origin + '/recrutement?merci=CV-0000000000000000');
    assert.equal(await page.getByText('Votre candidature a bien été reçue.').count(), 0);
    assert.ok(await page.locator('input[name="cv"]').isVisible());
    const floatingWhatsApp = page.getByRole('link', { name: 'Écrire sur WhatsApp' });
    assert.equal(await floatingWhatsApp.getAttribute('href'), 'https://wa.me/212667775010');
    await page.getByRole('link', { name: 'Déposer mon CV' }).click();
    assert.equal(new URL(page.url()).hash, '#candidature');
    assert.ok(await floatingWhatsApp.isVisible());
    await page.getByLabel('Nom complet').fill('Candidat Démo');
    await page.getByLabel('Email').fill('candidat@example.test');
    await page.getByLabel('Téléphone').fill('+212 600 000 009');
    await page.getByLabel('Poste souhaité').selectOption('gardiennage');
    await page.getByLabel('Message', { exact: true }).fill('Disponible dès janvier.');
    await page.locator('input[name="cv"]').setInputFiles({ name: 'candidature.txt', mimeType: 'text/plain', buffer: Buffer.from('Invalid file') });
    assert.ok(await page.getByRole('alert').getByText('Ajoutez un CV en PDF de 10 Mo maximum.').isVisible());
    assert.equal(await page.getByLabel('Nom complet').inputValue(), 'Candidat Démo');
    await page.locator('input[name="cv"]').setInputFiles({ name: 'candidature.pdf', mimeType: 'application/pdf', buffer: pdf });
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Envoyer ma candidature' }).click();
    const receipt = await page.getByRole('status').getByText(/CV-[A-F0-9]{16}/).innerText();
    assert.equal((await sendFile(pdf)).headers.get('location'), '/recrutement?merci=' + receipt + '#candidature');
    assert.equal((await fetch(origin + '/admin/cv/' + receipt)).status, 403);
    assert.equal((await fetch(origin + '/admin/parametres', { method: 'POST' })).status, 403);

    await page.goto(origin + '/admin');
    await page.getByLabel('Mot de passe').fill(password);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('link', { name: 'Candidatures et CV' }).click();
    const sidebar = await page.locator('.admin-sidebar').boundingBox();
    const content = await page.locator('.admin-main').boundingBox();
    assert.ok(sidebar && content && sidebar.x + sidebar.width <= content.x);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByText(receipt, { exact: false }).click();
    assert.equal(await page.locator('details').count(), 1);
    assert.ok(await page.getByText('Disponible dès janvier.').isVisible());
    const url = await page.getByRole('link', { name: 'Télécharger le CV' }).getAttribute('href');
    const download = await page.request.get(origin + url);
    assert.equal(download.status(), 200);
    assert.match(download.headers()['content-disposition'], /^attachment/);
    assert.match(download.headers()['cache-control'], /no-store/);
    assert.deepEqual(await download.body(), pdf);
    await page.getByLabel('Statut de la candidature').selectOption('retenu');
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await page.getByRole('status').getByText('Statut enregistré.').waitFor();

    await page.getByRole('link', { name: 'Paramètres du site' }).click();
    await page.getByLabel('Email', { exact: true }).fill('entreprise@example.test');
    await page.getByLabel('Titre principal (FR)', { exact: true }).fill('Bienvenue chez A PRO GARDE');
    await page.getByLabel('Titre principal (AR)', { exact: true }).fill('أهلاً بكم في الموقع');
    await page.getByRole('button', { name: 'Enregistrer les paramètres' }).click();
    await page.getByRole('status').getByText('Paramètres enregistrés.').waitFor();
    await page.goto(origin + '/contact');
    assert.equal(await page.getByRole('link', { name: 'entreprise@example.test' }).getAttribute('href'), 'mailto:entreprise@example.test');
    await page.goto(origin + '/');
    assert.match(await page.locator('h1').innerText(), /Bienvenue chez A PRO GARDE/);
    await page.goto(origin + '/ar');
    assert.match(await page.locator('h1').innerText(), /أهلاً بكم في الموقع/);
  } finally {
    await page.close();
  }
});

test('Avis client nommé, modération protégée et publication', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    assert.equal((await fetch(origin + '/admin/avis', { method: 'POST' })).status, 403);
    const invalid = await fetch(origin + '/api/avis', {
      method: 'POST', headers: { Origin: origin }, redirect: 'manual',
      body: new URLSearchParams({ name: ' ', comment: 'Commentaire', rating: '5', consent: 'on' }),
    });
    assert.equal(invalid.headers.get('location'), '/realisations?avis=invalide#laisser-un-avis');

    await page.goto(origin + '/realisations#laisser-un-avis');
    const comment = 'Service professionnel et suivi attentif.';
    await page.getByLabel(/Nom complet/).fill('Client Exemple');
    await page.getByLabel(/^Note/).selectOption('5');
    await page.getByLabel(/Votre commentaire/).fill(comment);
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Envoyer mon avis' }).click();
    await page.getByRole('status').getByText(/Merci pour votre avis/).waitFor();
    assert.equal(await page.getByText(comment, { exact: true }).count(), 0);

    await page.goto(origin + '/admin');
    await page.getByLabel('Mot de passe').fill(password);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.getByRole('link', { name: 'Avis clients' }).click();
    const review = page.locator('.review-card').filter({ hasText: comment });
    await review.getByLabel('Statut').selectOption('published');
    await review.getByRole('button', { name: 'Enregistrer' }).click();
    await page.getByRole('status').getByText('Statut enregistré.').waitFor();
    await page.goto(origin + '/ar/realisations#avis-clients');
    assert.ok(await page.getByText(comment, { exact: true }).isVisible());
    assert.ok(await page.getByText('Client Exemple', { exact: true }).isVisible());

    await page.goto(origin + '/admin?onglet=avis');
    await review.getByLabel('Statut').selectOption('hidden');
    await review.getByRole('button', { name: 'Enregistrer' }).click();
    await page.getByRole('status').getByText('Statut enregistré.').waitFor();
    await page.goto(origin + '/');
    assert.equal(await page.getByText(comment, { exact: true }).count(), 0);
  } finally {
    await page.close();
  }
});
