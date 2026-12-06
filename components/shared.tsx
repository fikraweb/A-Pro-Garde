import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { localPath, translate, type Locale } from '../lib/locale';
import { company, services } from '../lib/company';

export function Brand({ locale }: { locale: Locale }) {
  return <Link href={localPath(locale, "/")} className="brand"><span className="brand-icon"><Image src={company.logo} alt="" unoptimized width={56} height={50} /></span><span><bdi>A PRO GARDE</bdi><small>{translate(locale, "Services aux entreprises")}</small></span></Link>;
}
export function CTA({ href = '/demande-de-devis', children, muted = false, locale }: { href?: string; children?: React.ReactNode; muted?: boolean; locale: Locale }) {
  return <Link className={'button ' + (muted ? 'button-outline' : '')} href={localPath(locale, href)}>{children ?? translate(locale, "Demander un devis")}<ArrowUpRight size={19} aria-hidden /></Link>;
}
export function Photo({ src, alt, className = '', priority = false, sizes = '(max-width: 760px) 100vw, 60vw' }: { src: string; alt: string; className?: string; priority?: boolean; sizes?: string }) {
  return <div className={'photo ' + className}><Image src={src} alt={alt} fill sizes={sizes} preload={priority} /></div>;
}
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow"><span aria-hidden />{children}</p>;
}
export function FinalCTA({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  return <section className="final-cta"><div className="wrap final-inner"><div><Eyebrow>{t('Échangeons')}</Eyebrow><h2>{t('Votre prochain projet')}<br /> {t('commence ici.')}</h2><p>{t('Parlons de vos besoins et construisons ensemble une solution adaptée à vos espaces.')}</p></div><CTA locale={locale} /></div></section>;
}
export function Intro({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return <header className="page-intro wrap"><Eyebrow>{label}</Eyebrow><h1>{title}</h1>{children && <div className="intro-copy">{children}</div>}</header>;
}
export function Footer({ locale, social, phones }: { locale: Locale; social: string; phones: string[] }) {
  const t = (text: string) => translate(locale, text);
  return <footer className="site-footer"><div className="wrap"><div className="footer-grid"><div><Brand locale={locale} /><p>{t('Gardiennage, nettoyage et entretien des espaces verts au Maroc.')}</p>{[...new Set(phones.filter(Boolean))].map(phone =>
    <a key={phone} href={'tel:' + phone.replace(/[^+\d]/g, '')} dir="ltr">{phone}</a>)}</div><div><h2>{t('Expertises')}</h2>{services.map(s => <Link key={s.slug} href={localPath(locale, '/services/' + s.slug)}>{t(s.title)}</Link>)}</div><div><h2>A PRO GARDE</h2><Link href={localPath(locale, '/a-propos')}>{t('À propos')}</Link><Link href={localPath(locale, '/realisations')}>{t('Réalisations')}</Link><Link href={localPath(locale, '/contact')}>{t('Contact')}</Link><Link href={localPath(locale, '/recrutement')}>{t('Recrutement')}</Link>{social && <a href={social}>{t('Réseaux sociaux')}</a>}</div><Link className="footer-arrow" href={localPath(locale, '/demande-de-devis')} aria-label={t('Demander un devis')}><ArrowDownRight size={32} /></Link></div><div className="footer-bottom"><span>© {new Date().getFullYear()} A PRO GARDE</span><Link href={localPath(locale, '/confidentialite')}>{t('Confidentialité')}</Link><Link href={localPath(locale, '/mentions-legales')}>{t('Mentions légales')}</Link></div></div></footer>;
}
export function ProjectGrid({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  const projects = [['Siège d’entreprise', 'Gardiennage', '/images/projet-securite.webp', 'Organisation des accès et rondes autour d’un siège tertiaire.'], ['Immeuble de bureaux', 'Nettoyage', '/images/projet-nettoyage.webp', 'Entretien planifié des bureaux, sanitaires et espaces communs.'], ['Cour paysagère', 'Jardinage', '/images/projet-jardinage.webp', 'Entretien saisonnier des plantations et des cheminements.']];
  return <div className="project-grid">{projects.map(([title, category, image, desc]) => <article key={title}><Photo src={image} alt={t(title)} /><p className="project-tag">{t(category)} · {t('Exemple illustratif')}</p><h3>{t(title)}</h3><p>{t(desc)}</p></article>)}</div>;
}
