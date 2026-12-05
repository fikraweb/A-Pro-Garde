'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Brand, CTA } from './shared';
import { services } from '../lib/company';

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 24); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function close() { setOpen(false); setExpanded(false); }

  return <header className={`nav ${path === '/' && !scrolled && !open ? 'nav-hero' : ''}`} onKeyDown={event => { if (event.key === 'Escape') close(); }}>
    <div className="nav-inner"><div onClick={close}><Brand /></div>
      <button className="mobile-toggle" aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={open} aria-controls="main-menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav id="main-menu" className={open ? 'nav-links is-open' : 'nav-links'} aria-label="Navigation principale">
        <div className="nav-dropdown"><button aria-expanded={expanded} aria-controls="services-menu" onClick={() => setExpanded(!expanded)}>Expertises <ChevronDown size={14} /></button>
          {expanded && <div id="services-menu" className="dropdown"><Link href="/services" onClick={close}>Toutes nos expertises</Link>{services.map(s => <Link key={s.slug} href={'/services/' + s.slug} onClick={close}>{s.title}</Link>)}</div>}
        </div>
        {[['À propos', '/a-propos'], ['Réalisations', '/realisations'], ['Contact', '/contact']].map(([name, href]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} onClick={close}>{name}</Link>)}
        <div className="nav-action" onClick={close}><CTA /></div>
      </nav>
    </div>
  </header>;
}
