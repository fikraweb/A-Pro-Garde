'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Info } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { localPath, translate, type Locale } from '../lib/locale';
import { references } from '../lib/references';

const albums = references.map(reference => [
  ...(!reference.photos?.length || reference.showIllustration
    ? [{ reference, visual: reference.illustration, illustrative: true }]
    : []),
  ...(reference.photos ?? []).map(visual => ({ reference, visual, illustrative: false })),
]);
// Give every site a turn before showing more photos from longer albums.
const slides = Array.from({ length: Math.max(...albums.map(album => album.length)) }, (_, index) =>
  albums.flatMap(album => album[index] ? [album[index]] : []),
).flat();
const slideDuration = 4600;

export function ClientReferences({ locale, preview = false }: { locale: Locale; preview?: boolean }) {
  const t = (value: string) => translate(locale, value);
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const rotating = visible && !keyboardFocused;

  useEffect(() => {
    const carousel = root.current;
    if (!carousel) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .35 });
    observer.observe(carousel);

    function selectHash() {
      if (preview) return;
      const index = slides.findIndex(({ reference }) => '#' + reference.id === window.location.hash);
      if (index >= 0) { setActive(index); setRevealed(false); }
    }
    selectHash();
    window.addEventListener('hashchange', selectHash);
    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', selectHash);
    };
  }, [preview]);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActive(index => (index + 1) % slides.length);
      setRevealed(false);
    }, slideDuration);
    return () => window.clearInterval(timer);
  }, [active, revealed, rotating]);

  const { reference, illustrative } = slides[active];
  return <div ref={root} className="reference-carousel" role="region" aria-label={t('Galerie des références')}
    onFocus={event => { if (event.target.matches(':focus-visible')) setKeyboardFocused(true); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocused(false); }}
    onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const forward = (event.key === 'ArrowRight') === (locale !== 'ar');
      setActive(index => (index + (forward ? 1 : slides.length - 1)) % slides.length);
      setRevealed(false);
    }}>
    {!preview && references.map(site => <span className="reference-anchor" id={site.id} key={site.id} />)}
    <div className="reference-visuals">
      {slides.map(({ visual }, index) => {
        const distance = (index - active + slides.length) % slides.length;
        if (distance > 1 && distance < slides.length - 1) return null;
        return <div className="reference-frame" key={visual.src} data-current={index === active} aria-hidden={index !== active}>
        <div className="reference-bleed" aria-hidden="true" style={{ backgroundImage: `url("${visual.src}")` }} />
        <Image fill unoptimized src={visual.src} alt={visual.alt[locale]} sizes="90vw" />
      </div>;
      })}
      <button type="button" className="reference-reveal" aria-label={t(revealed ? 'Masquer le nom du site' : 'Afficher le nom du site')}
        aria-expanded={revealed} onClick={() => setRevealed(value => !value)}>
        <span className="reference-reveal-label"><Info size={15} aria-hidden="true" />{t(revealed ? 'Masquer le nom du site' : 'Afficher le nom du site')}</span>
      </button>
      {illustrative && <p className="reference-disclosure">{t('Illustration du type de site')}</p>}
      {revealed && <div className="reference-caption" aria-live="polite">
        <h3>{preview ? <Link href={localPath(locale, '/realisations#' + reference.id)}>
          <bdi>{reference.name}</bdi><ArrowUpRight size={16} aria-hidden="true" />
        </Link> : <bdi>{reference.name}</bdi>}</h3>
      </div>}
      <div className="reference-progress" aria-hidden="true">
        {slides.map(({ visual }, index) => <span key={visual.src} data-current={index === active}
          data-rotating={index === active && rotating} />)}
      </div>
    </div>
  </div>;
}
