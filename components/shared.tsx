import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { company, services } from '../lib/company';

export function Brand() {
  return <Link href="/" className="brand"><Image src={company.logo} alt="" width={38} height={38} /><span>A PRO GARDE<small>SERVICES AUX ENTREPRISES</small></span></Link>;
}
export function CTA({ href = '/demande-de-devis', children = 'Demander un devis', muted = false }: { href?: string; children?: React.ReactNode; muted?: boolean }) {
  return <Link className={'button ' + (muted ? 'button-outline' : '')} href={href}>{children}<ArrowUpRight size={19} aria-hidden /></Link>;
}
export function Photo({ src, alt, className = '', priority = false, sizes = '(max-width: 760px) 100vw, 60vw' }: { src: string; alt: string; className?: string; priority?: boolean; sizes?: string }) {
  return <div className={'photo ' + className}><Image src={src} alt={alt} fill sizes={sizes} preload={priority} /></div>;
}
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow"><span aria-hidden />{children}</p>;
}
export function FinalCTA() {
  return <section className="final-cta"><div className="wrap final-inner"><div><Eyebrow>Échangeons</Eyebrow><h2>Votre prochain projet<br /> commence ici.</h2><p>Parlons de vos besoins et construisons ensemble une solution adaptée à vos espaces.</p></div><CTA /></div></section>;
}
export function Intro({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return <header className="page-intro wrap"><Eyebrow>{label}</Eyebrow><h1>{title}</h1>{children && <div className="intro-copy">{children}</div>}</header>;
}
export function Footer() {
  return <footer className="site-footer"><div className="wrap"><div className="footer-grid"><div><Brand /><p>Gardiennage, nettoyage et entretien des espaces verts au Maroc.</p></div><div><h2>Expertises</h2>{services.map(s => <Link key={s.slug} href={'/services/' + s.slug}>{s.title}</Link>)}</div><div><h2>A PRO GARDE</h2><Link href="/a-propos">À propos</Link><Link href="/realisations">Réalisations</Link><Link href="/contact">Contact</Link>{company.social && <a href={company.social}>Réseaux sociaux</a>}</div><Link className="footer-arrow" href="/demande-de-devis" aria-label="Demander un devis"><ArrowDownRight size={32} /></Link></div><div className="footer-bottom"><span>© {new Date().getFullYear()} A PRO GARDE</span><Link href="/confidentialite">Confidentialité</Link><Link href="/mentions-legales">Mentions légales</Link></div></div></footer>;
}
export function ProjectGrid() {
  const projects = [['Siège d’entreprise', 'Gardiennage', '/images/projet-securite.webp', 'Organisation des accès et rondes autour d’un siège tertiaire.'], ['Immeuble de bureaux', 'Nettoyage', '/images/projet-nettoyage.webp', 'Entretien planifié des bureaux, sanitaires et espaces communs.'], ['Cour paysagère', 'Jardinage', '/images/projet-jardinage.webp', 'Entretien saisonnier des plantations et des cheminements.']];
  return <div className="project-grid">{projects.map(([title, category, image, desc]) => <article key={title}><Photo src={image} alt={title} /><p className="project-tag">{category} · Exemple illustratif</p><h3>{title}</h3><p>{desc}</p></article>)}</div>;
}
