'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { localPath, translate, type Locale } from '../lib/locale';
import { references } from '../lib/references';

export function ClientReferences({ locale, preview = false }: { locale: Locale; preview?: boolean }) {
  const t = (value: string) => translate(locale, value);
  const root = useRef<HTMLDivElement>(null);
  const [selectedPhotos, setSelectedPhotos] = useState<Record<string, number>>({});
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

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
      const index = references.findIndex(item => '#' + item.id === window.location.hash);
      if (index >= 0) {
        setActive(index);
        setPlaying(false);
      }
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
    if (!playing || !visible || hovered) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(index => (index + 1) % references.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [hovered, playing, visible]);

  function select(index: number) {
    setActive((index + references.length) % references.length);
    setPlaying(false);
  }

  const reference = references[active];
  const photoIndex = selectedPhotos[reference.id] ?? 0;
  const photo = reference.photos?.[photoIndex];
  const visual = photo ?? reference.illustration;
  return <div ref={root} className="reference-carousel" role="region" aria-label={t('Galerie des références')}
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }} onPointerLeave={() => setHovered(false)}
    onFocus={event => {
      if (event.target.matches(':focus-visible') && !event.currentTarget.contains(event.relatedTarget)) setPlaying(false);
    }}>
    {!preview && references.map(site => <span className="reference-anchor" id={site.id} key={site.id} />)}
    <div className="reference-controls">
      <button type="button" onClick={() => select(active - 1)} aria-label={t('Référence précédente')}><ArrowLeft size={18} className="directional" /></button>
      <bdi>{active + 1} / {references.length}</bdi>
      <button type="button" onClick={() => select(active + 1)} aria-label={t('Référence suivante')}><ArrowRight size={18} className="directional" /></button>
      <button type="button" onClick={() => setPlaying(!playing)} aria-label={t(playing ? 'Mettre en pause' : 'Démarrer le défilement')}>
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </button>
    </div>
    <div aria-live={playing ? 'off' : 'polite'}>
      <figure className={photo?.portrait ? "reference-slide reference-slide-portrait" : "reference-slide"} key={visual.src}>
        <Image fill unoptimized src={visual.src} alt={visual.alt[locale]} sizes="(max-width: 720px) 90vw, 1200px" />
        <figcaption>
          {!reference.photos?.length && <p>{t('Illustration du type de site')}</p>}
          <h3>{preview ? <Link href={localPath(locale, '/realisations#' + reference.id)}><bdi>{reference.name}</bdi><ArrowUpRight size={19} aria-hidden="true" /></Link> : <bdi>{reference.name}</bdi>}</h3>
        </figcaption>
      </figure>
    </div>
    {reference.photos && reference.photos.length > 1 && <div className="reference-thumbnails" role="group" aria-label={t('Photos du site')}>
      {reference.photos.map((item, index) => <button type="button" key={item.src}
        aria-label={item.alt[locale]} aria-pressed={index === photoIndex} onClick={() => {
          setSelectedPhotos(current => ({ ...current, [reference.id]: index }));
          setPlaying(false);
        }}>
        <Image src={item.src} alt="" fill sizes="70px" unoptimized />
      </button>)}
    </div>}
    <div className="reference-selectors">
      {references.map((site, index) => <button key={site.id} type="button" aria-pressed={active === index} onClick={() => select(index)}><bdi>{site.name}</bdi></button>)}
    </div>
  </div>;
}
