'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, MessageCircle } from 'lucide-react';
import { Photo, CTA } from './shared';
import { localPath, translate, type Locale } from '../lib/locale';
import { services } from '../lib/company';
import { cleanFields, clientTypes, contactFields, contactMethods, frequencies, labels, projectFields, validateFields, type Fields, type Errors } from '../lib/forms';

type Service = typeof services[number]['slug'];
const stages = ['Expertises', 'Votre projet', 'Coordonnées', 'Vérification'];
const options: Record<string, string[]> = { clientType: clientTypes, frequency: frequencies, method: contactMethods };
const types: Record<string, string> = { email: 'email', phone: 'tel', surface: 'text', startDate: 'date' };

function Field({ name, fields, setField, errors, label, locale }: { locale: Locale; name: string; fields: Fields; setField: (key: string, value: string) => void; errors: Errors; label?: string }) {
  const t = (text: string) => translate(locale, text);
  const required = ['clientType', 'property', 'city', 'frequency', 'description', 'name', 'email', 'method', 'message'].includes(name)
    || (name === 'phone' && fields.method === 'Téléphone') || (name === 'organization' && ['Entreprise', 'Administration'].includes(fields.clientType));
  const multiline = ['description', 'message', ...services.map(s => s.slug)].includes(name);
  const id = 'field-' + name;
  const props = { id, name, value: fields[name] || '', required, 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? id + '-error' : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setField(name, event.target.value) };
  return <div className={'field ' + (multiline ? 'field-wide' : '')}><label htmlFor={id}>{t(label || labels[name])}{required && ' *'}</label>
    {options[name] ? <select {...props}><option value="">{t('Sélectionner')}</option>{options[name].map(item => <option key={item} value={item}>{t(item)}</option>)}</select>
      : multiline ? <textarea {...props} rows={4} maxLength={name === 'description' || name === 'message' ? 4000 : 250} />
      : <input {...props} type={types[name] || 'text'} dir={['email', 'phone', 'surface', 'startDate'].includes(name) ? 'ltr' : 'auto'} maxLength={250} inputMode={name === 'surface' ? 'decimal' : undefined} autoComplete={{ email: 'email', name: 'name', phone: 'tel', organization: 'organization' }[name]} />}
    {errors[name] && <span className="error" id={id + '-error'}>{t(errors[name])}</span>}</div>;
}

function useSubmission(endpoint: string) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState('');
  const request = useRef({ key: '', pending: false });
  async function send(fields: Fields, selected: Service[] = []) {
    if (request.current.pending) return null;
    request.current.pending = true;
    setBusy(true);
    setError('');
    try {
      request.current.key ||= globalThis.crypto?.randomUUID?.() || Array.from(globalThis.crypto.getRandomValues(new Uint8Array(18)), byte => byte.toString(16).padStart(2, '0')).join('');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: request.current.key, fields, services: selected }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      if (!response.ok || !data.reference) {
        if (response.status === 409) {
          request.current.key = '';
          setError('Les informations ont changé depuis le premier envoi. Réessayez pour envoyer cette version.');
        } else {
          setError(data.error || 'L’envoi a échoué. Réessayez.');
          if (response.status === 422) request.current.key = '';
        }
        return (data.errors as Errors | undefined) || null;
      }
      setReference(data.reference);
    } catch {
      setError('Connexion interrompue. Réessayez pour confirmer l’envoi.');
    } finally {
      request.current.pending = false;
      setBusy(false);
    }
    return null;
  }
  return { send, error, busy, reference };
}
function Confirmation({ reference, contact, locale, whatsappHref }: { reference: string; contact?: boolean; locale: Locale; whatsappHref?: string }) {
  const t = (text: string) => translate(locale, text);
  return <div className="confirmation">
    <div role="status"><Check size={32} /><h2>{t(contact ? 'Message reçu.' : 'Votre demande a été reçue.')}</h2>
      <p>{t('Votre référence')} <strong><bdi>{reference}</bdi></strong></p>
    </div>
    {whatsappHref && <p className="small">{t('Ouvrez le message prérempli, puis appuyez sur Envoyer dans WhatsApp.')}</p>}
    <div className="confirmation-actions">
      {whatsappHref && <a className="button button-whatsapp" href={whatsappHref} target="_blank" rel="noreferrer">
        <MessageCircle size={19} aria-hidden="true" />{t('Envoyer par WhatsApp')}
      </a>}
      <CTA locale={locale} href="/" muted>{t('Retour à l’accueil')}</CTA>
    </div>
  </div>;
}
export function QuoteForm({ initial, locale, whatsapp }: { initial?: Service; locale: Locale; whatsapp?: string }) {
  const t = (text: string) => translate(locale, text);
  const [step, setStep] = useState(0);
  const [multiple, setMultiple] = useState(false);
  const [selected, setSelected] = useState<Service[]>(initial ? [initial] : []);
  const [fields, setFields] = useState<Fields>({});
  const [errors, setErrors] = useState<Errors>({});
  const form = useSubmission('/api/devis');
  const heading = useRef<HTMLHeadingElement>(null);
  const active = services.filter(s => selected.includes(s.slug));
  const inputKeys = [...projectFields, ...selected];
  const setField = (key: string, value: string) => setFields(current => ({ ...current, [key]: value }));
  function move(index: number) {
    setStep(index);
    setErrors({});
    requestAnimationFrame(() => heading.current?.focus());
  }
  function toggle(slug: Service) {
    setErrors({});
    setSelected(previous => multiple
      ? previous.includes(slug) ? previous.filter(item => item !== slug) : [...previous, slug]
      : [slug]);
  }

  async function next(event: FormEvent) {
    event.preventDefault();
    const keys = step === 1 ? inputKeys : contactFields;
    const filtered = cleanFields(fields, [...inputKeys, ...contactFields]);
    if (filtered.clientType === 'Particulier') delete filtered.organization;
    const issues = step === 0 ? selected.length < (multiple ? 2 : 1) ? { services: multiple ? 'Sélectionnez au moins deux expertises.' : 'Sélectionnez une expertise.' } : {} : validateFields(filtered, keys);
    if (Object.keys(issues).length) { setErrors(issues); return; }
    if (step < 3) { move(step + 1); return; }
    const serverErrors = await form.send(filtered, selected);
    if (serverErrors) {
      move(serverErrors.services ? 0 : inputKeys.some(key => serverErrors[key]) ? 1 : 2);
      setErrors(serverErrors);
    }
  }

  const summary = step === 3 ? [
    [t('Expertises'), active.map(s => t(s.short)).join(locale === 'ar' ? '، ' : ', ')],
    ...[...inputKeys, ...contactFields]
      .filter(key => fields[key]?.trim() && (key !== 'organization' || fields.clientType !== 'Particulier'))
      .map(key => [t(labels[key] || active.find(s => s.slug === key)?.question || key), options[key] ? t(fields[key]) : fields[key].trim()]),
  ] : [];

  if (form.reference) {
    const message = [
      'A PRO GARDE — ' + t('Demande de devis'),
      t('Votre référence') + ' : ' + form.reference,
      '',
      ...summary.map(([label, value]) => label + ' : ' + value),
    ].join('\n');
    return <Confirmation locale={locale} reference={form.reference}
      whatsappHref={whatsapp ? 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(message.toWellFormed()) : undefined} />;
  }
  return <div className="wizard">
    <ol className="wizard-progress">{stages.map((name, index) => <li key={name} aria-current={index === step ? 'step' : undefined} className={index <= step ? 'current' : ''}><span>{index < step ? <Check size={14} /> : index + 1}</span>{t(name)}</li>)}</ol>
    <form onSubmit={next} noValidate>
      <div className="wizard-stage" key={step}>
        <h2 ref={heading} tabIndex={-1}>{t(['Choisissez vos expertises', 'Décrivez votre projet', 'Comment vous joindre ?', 'Vérifiez votre demande'][step])}</h2>
        {step === 0 && <><div className="select-services">{services.map(s => <button type="button" key={s.slug} aria-pressed={selected.includes(s.slug)} onClick={() => toggle(s.slug)}><Photo src={s.image} alt="" sizes="(max-width: 600px) 40vw, 30vw" /><span>{t(s.short)}{selected.includes(s.slug) && <Check size={18} />}</span></button>)}</div>
          <label className="multi"><input type="checkbox" checked={multiple} onChange={event => { setMultiple(event.target.checked); setErrors({}); if (!event.target.checked) setSelected(previous => previous.slice(0, 1)); }} /> {t('Plusieurs services')}</label>
          {errors.services && <p className="error" role="alert">{t(errors.services)}</p>}</>}
        {step === 1 && <div className="fields">{projectFields.filter(key => key !== 'organization' || fields.clientType !== 'Particulier').map(key => <Field locale={locale} key={key} name={key} {...{ fields, setField, errors }} />)}{active.map(s => <Field locale={locale} key={s.slug} name={s.slug} label={s.question} {...{ fields, setField, errors }} />)}</div>}
        {step === 2 && <div className="fields">{contactFields.map(key => <Field locale={locale} key={key} name={key} {...{ fields, setField, errors }} />)}</div>}
        {step === 3 && <><dl className="summary">{summary.map(([label, value], index) => <div key={index}><dt>{label}</dt><dd dir="auto">{value}</dd></div>)}</dl><p className="small">{t('Les informations servent à traiter votre demande.')} <a href={localPath(locale, '/confidentialite')}>{t('Politique de confidentialité')}</a></p></>}
      </div>
      {form.error && <p className="error" role="alert">{t(form.error)}</p>}
      <div className="form-actions">{step > 0 && <button type="button" className="button button-outline" disabled={form.busy} onClick={() => move(step - 1)}><ArrowLeft className="directional" size={18} /> {t('Retour')}</button>}<button className="button" disabled={form.busy}>{t(form.busy ? 'Envoi en cours…' : step === 3 ? 'Envoyer ma demande' : 'Continuer')}<ArrowRight className="directional" size={18} /></button></div>
    </form>
  </div>;
}

export function ContactForm({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  const [fields, setFields] = useState<Fields>({});
  const [errors, setErrors] = useState<Errors>({});
  const form = useSubmission('/api/contact');
  const keys = ['name', 'email', 'phone', 'message'];
  const setField = (key: string, value: string) => setFields(current => ({ ...current, [key]: value }));
  async function submit(event: FormEvent) {
    event.preventDefault();
    const filtered = cleanFields(fields, keys);
    const issues = validateFields(filtered, keys);
    setErrors(issues);
    if (!Object.keys(issues).length) {
      const serverErrors = await form.send(filtered);
      if (serverErrors) setErrors(serverErrors);
    }
  }
  if (form.reference) return <Confirmation locale={locale} contact reference={form.reference} />;
  return <form className="contact-form" noValidate onSubmit={submit}><div className="fields">{keys.map(key => <Field locale={locale} key={key} name={key} {...{ fields, setField, errors }} />)}</div><p className="small"><a href={localPath(locale, '/confidentialite')}>{t('Politique de confidentialité')}</a></p>{form.error && <p className="error" role="alert">{t(form.error)}</p>}<button className="button" disabled={form.busy}>{t(form.busy ? 'Envoi en cours…' : 'Envoyer le message')}<ArrowRight className="directional" size={18} /></button></form>;
}
