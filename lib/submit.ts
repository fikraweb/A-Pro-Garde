import 'server-only';
import { type NextRequest, NextResponse } from 'next/server';
import { cleanFields, contactFields, projectFields, serviceSlugs, validateFields } from './forms';
import { readJson, sameOrigin } from './http';
import { saveRequest, type RequestRow } from './store';

async function notifyEmail(reference: string) {
  const { RESEND_API_KEY: key, QUOTE_EMAIL: to, QUOTE_FROM_EMAIL: from } = process.env;
  if (!key || !to || !from) return;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': reference },
      body: JSON.stringify({ from, to: [to], subject: 'Nouvelle demande A PRO GARDE ' + reference,
        text: 'Référence : ' + reference + '. Retrouvez les détails dans l’espace d’administration.' }),
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) console.error('Notification Resend refusée', reference, response.status);
  } catch {
    console.error('Notification Resend indisponible', reference);
  }
}

async function notifyWhatsApp(reference: string) {
  const {
    WHATSAPP_ACCESS_TOKEN: token,
    WHATSAPP_PHONE_NUMBER_ID: sender,
    WHATSAPP_NOTIFY_TO: recipient,
    WHATSAPP_TEMPLATE_NAME: template,
    WHATSAPP_TEMPLATE_LANGUAGE: language = 'fr',
    WHATSAPP_GRAPH_VERSION: version = 'v25.0',
  } = process.env;
  if (!token && !sender && !recipient && !template) return;

  const to = recipient?.replace(/^\+/, '');
  if (!token || !sender || !/^\d+$/.test(sender) || !to || !/^[1-9]\d{7,14}$/.test(to)
    || !template || !/^v\d+\.\d+$/.test(version)) {
    console.error('Configuration WhatsApp incomplète ou invalide', reference);
    return;
  }

  try {
    const response = await fetch(`https://graph.facebook.com/${version}/${sender}/messages`, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: template,
          language: { code: language },
          components: [{ type: 'body', parameters: [{ type: 'text', text: reference }] }],
        },
      }),
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) console.error('Notification WhatsApp refusée', reference, response.status);
  } catch {
    console.error('Notification WhatsApp indisponible', reference);
  }
}

export async function submit(request: NextRequest, kind: RequestRow['kind']) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origine refusée.' }, { status: 403 });
  const body = await readJson(request);
  if (!body || typeof body !== 'object' || typeof body.key !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.key)) {
    return NextResponse.json({ error: 'Demande invalide.' }, { status: 400 });
  }
  const keys = kind === 'devis' ? [...projectFields, ...contactFields, ...serviceSlugs] : ['name', 'email', 'phone', 'message'];
  const fields = cleanFields(body.fields, keys);
  if (fields.clientType === 'Particulier') fields.organization = '';
  const errors = validateFields(fields, keys);
  const supplied = body.services;
  const selected = Array.isArray(supplied) ? serviceSlugs.filter(slug => supplied.includes(slug)) : [];
  if (kind === 'devis' && (!Array.isArray(supplied) || selected.length === 0 || supplied.length !== selected.length)) errors.services = 'Sélectionnez au moins une expertise.';
  for (const slug of serviceSlugs) if (!selected.includes(slug)) delete fields[slug];
  if (Object.keys(errors).length) return NextResponse.json({ error: 'Vérifiez les champs indiqués.', errors }, { status: 422 });
  try {
    const result = await saveRequest(kind, body.key, fields, kind === 'devis' ? selected : []);
    if (!result) return NextResponse.json({ error: 'Cette référence correspond à une demande différente.' }, { status: 409 });
    if (result.created) {
      await Promise.all([notifyEmail(result.reference), notifyWhatsApp(result.reference)]);
    }
    return NextResponse.json({ reference: result.reference }, { status: result.created ? 201 : 200 });
  } catch (error) {
    console.error('Stockage des demandes indisponible', error);
    return NextResponse.json({ error: 'L’envoi est momentanément indisponible. Réessayez.' }, { status: 503 });
  }
}
