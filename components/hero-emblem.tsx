'use client';

import Image from 'next/image';
import type { CSSProperties, PointerEvent } from 'react';

export function HeroEmblem({ logo, name }: { logo: string; name: string }) {
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - left) / width - .5;
    const y = (event.clientY - top) / height - .5;
    event.currentTarget.style.setProperty('--tilt-x', `${-y * 19}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${x * 24}deg`);
  }

  return <div className="hero-emblem" onPointerMove={tilt} onPointerLeave={event => {
    event.currentTarget.style.removeProperty('--tilt-x');
    event.currentTarget.style.removeProperty('--tilt-y');
  }}>
    <span className="hero-orbit" aria-hidden="true" />
    <div className="hero-medallion">
      <div className="hero-mark" style={{ '--emblem-logo': `url("${logo}")` } as CSSProperties}>
        <Image src={logo} alt={name} width={448} height={400} unoptimized />
        <span className="hero-mark-shine" aria-hidden="true" />
      </div>
    </div>
  </div>;
}
