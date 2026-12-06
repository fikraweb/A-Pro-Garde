'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Brand, CTA } from './shared';
import { localPath, translate, type Locale } from '../lib/locale';
import { services } from '../lib/company';

export function Nav({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  const path = usePathname();
  const page = path.replace(/^\/(ar|fr)(?=\/|$)/, '') || '/';
  const alternate = locale === 'ar' ? 'fr' : 'ar';
  const alternatePath = localPath(alternate, page);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const servicesToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 24); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function close() { setOpen(false); setExpanded(false); }

  return <header className={`nav ${page === '/' && !scrolled && !open ? 'nav-hero' : ''}`} onKeyDown={event => {
    if (event.key !== 'Escape') return;
    if (expanded) {
      setExpanded(false);
      servicesToggle.current?.focus();
    } else if (open) {
      close();
      mobileToggle.current?.focus();
    }
  }}>
    <div className="nav-inner"><div onClick={close}><Brand locale={locale} /></div>
      <a className="language-switch" href={alternatePath} hrefLang={alternate} lang={alternate} dir={alternate === 'ar' ? 'rtl' : 'ltr'} onClick={event => {
        const tail = window.location.search + window.location.hash;
        if (tail && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          event.preventDefault();
          window.location.assign(alternatePath + tail);
        }
      }}>{alternate === 'ar' ? 'العربية' : 'Français'}</a>
      <button ref={mobileToggle} className="mobile-toggle" aria-label={t(open ? 'Fermer le menu' : 'Ouvrir le menu')} aria-expanded={open} aria-controls="main-menu" onClick={() => open ? close() : setOpen(true)}>{open ? <X /> : <Menu />}</button>
      <nav id="main-menu" className={open ? 'nav-links is-open' : 'nav-links'} aria-label={t('Navigation principale')}>
        <div className="nav-dropdown"><button ref={servicesToggle} aria-expanded={expanded} aria-controls="services-menu" onClick={() => setExpanded(!expanded)}>{t('Expertises')} <ChevronDown size={14} /></button>
          <div id="services-menu" className="dropdown" hidden={!expanded}><Link href={localPath(locale, '/services')} onClick={close}>{t('Toutes nos expertises')}</Link>{services.map(s => <Link key={s.slug} href={localPath(locale, '/services/' + s.slug)} onClick={close}>{t(s.title)}</Link>)}</div>
        </div>
        {[['À propos', '/a-propos'], ['Réalisations', '/realisations'], ['Contact', '/contact'], ['Recrutement', '/recrutement']].map(([name, href]) => <Link key={href} href={localPath(locale, href)} aria-current={page === href ? 'page' : undefined} onClick={close}>{t(name)}</Link>)}
        <div className="nav-action" onClick={close}><CTA locale={locale} /></div>
      </nav>
    </div>
  </header>;
}
