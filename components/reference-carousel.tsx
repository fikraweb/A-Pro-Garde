'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { localPath, translate, type Locale } from '../lib/locale';
import { references } from '../lib/references';

const slides = references.flatMap(reference => {
  const photos = reference.photos;
  return photos?.length
    ? photos.map(visual => ({ reference, visual, illustrative: false }))
    : [{ reference, visual: reference.illustration, illustrative: true }];
});
const slideDuration = 4600;

export function ClientReferences({ locale, preview = false }: { locale: Locale; preview?: boolean }) {
  const t = (value: string) => translate(locale, value);
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const rotating = playing && visible && !hovered;

  useEffect(() => {
    const carousel = root.current;
    if (!carousel) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .35 });
    observer.observe(carousel);

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const respectMotion = () => { if (motion.matches) setPlaying(false); };
    respectMotion();
    motion.addEventListener('change', respectMotion);

    function selectHash() {
      if (preview) return;
      const index = slides.findIndex(({ reference }) => '#' + reference.id === window.location.hash);
      if (index >= 0) setActive(index);
    }
    selectHash();
    window.addEventListener('hashchange', selectHash);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', respectMotion);
      window.removeEventListener('hashchange', selectHash);
    };
  }, [preview]);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(index => (index + 1) % slides.length);
    }, slideDuration);
    return () => window.clearInterval(timer);
  }, [active, rotating]);

  function select(index: number) {
    setActive((index + slides.length) % slides.length);
    setPlaying(false);
  }

  const { reference, illustrative } = slides[active];
  return <div ref={root} className="reference-carousel" role="region" aria-label={t('Galerie des références')}
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }} onPointerLeave={() => setHovered(false)}
    onFocus={event => {
      if (event.target.matches(':focus-visible') && !event.currentTarget.contains(event.relatedTarget)) setPlaying(false);
    }}>
    {!preview && references.map(site => <span className="reference-anchor" id={site.id} key={site.id} />)}
    <div className="reference-visuals">
      {slides.map(({ visual }, index) => <div className="reference-frame" key={visual.src} data-current={index === active} aria-hidden={index !== active}>
        <Image fill unoptimized src={visual.src} alt={visual.alt[locale]} sizes="(max-width: 720px) 90vw, 60vw" />
      </div>)}
    </div>
    <div className="reference-panel">
      <div className="reference-caption" aria-live={playing ? 'off' : 'polite'}>
        <p className="reference-kicker">{t('Réalisations')}</p>
        <h3 key={reference.id}>{preview ? <Link href={localPath(locale, '/realisations#' + reference.id)}>
          <bdi>{reference.name}</bdi><ArrowUpRight size={16} aria-hidden="true" />
        </Link> : <bdi>{reference.name}</bdi>}</h3>
        <p className="reference-disclosure">{illustrative && t('Illustration du type de site')}</p>
      </div>
      <div>
        <div className="reference-progress" aria-hidden="true">
          {slides.map(({ visual }, index) => <span key={visual.src} data-current={index === active}
            data-rotating={index === active && rotating} />)}
        </div>
        <div className="reference-controls">
          <button type="button" onClick={() => select(active - 1)} aria-label={t('Image précédente')}><ArrowLeft size={16} className="directional" /></button>
          <bdi>{active + 1} / {slides.length}</bdi>
          <button type="button" onClick={() => select(active + 1)} aria-label={t('Image suivante')}><ArrowRight size={16} className="directional" /></button>
          <button type="button" onClick={() => setPlaying(value => !value)} aria-label={t(playing ? 'Mettre en pause' : 'Démarrer le défilement')}>
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
        </div>
      </div>
    </div>
  </div>;
}
