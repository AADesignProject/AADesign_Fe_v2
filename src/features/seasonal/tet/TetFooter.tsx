'use client';

import { useRef } from 'react';

import { useScrollAnimation } from '@/lib/gsap';

import Launcher from './Launcher';
import styles from './tet.module.scss';

// Kumquats spread over the canopy on a sunflower spiral (no randomness).
const fruits = Array.from({ length: 30 }, (_, index) => {
  const radius = 8 + 54 * Math.sqrt(index / 30);
  const angle = index * 2.39996;
  return {
    x: +(100 + radius * Math.cos(angle)).toFixed(1),
    y: +(80 + radius * 0.9 * Math.sin(angle)).toFixed(1),
  };
});

const RedEnvelope = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={styles.swing}>
      <line y1="-8" stroke="#c9952f" strokeWidth="0.8" />
      <rect x="-6" width="12" height="17" rx="1.5" fill="#d0281d" />
      <path d="M-6 0 0 5 6 0" fill="none" stroke="#a81d14" />
      <rect x="-2" y="8" width="4" height="4" fill="#e8b84f" />
    </g>
  </g>
);

// Kumquat tree in a blue-and-white glazed pot, hung with lì xì.
const KumquatTree = () => (
  <svg viewBox="0 0 200 250" className={styles.tree} data-rise>
    <path
      d="M100 182c-2-20-4-30 0-50M100 152c10-10 18-18 24-30M99 160c-11-10-19-18-23-30"
      fill="none"
      stroke="#6b4a35"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <g fill="#2f5d2c">
      <circle cx="100" cy="88" r="58" />
      <circle cx="58" cy="108" r="34" />
      <circle cx="142" cy="108" r="34" />
      <circle cx="70" cy="60" r="36" />
      <circle cx="130" cy="60" r="36" />
      <circle cx="100" cy="40" r="32" />
    </g>
    <g fill="#3f7a3a">
      <circle cx="88" cy="70" r="40" />
      <circle cx="64" cy="52" r="22" />
      <circle cx="118" cy="46" r="24" />
    </g>
    {fruits.map(({ x, y }) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
        <g data-fruit>
          <circle r="5.2" fill="#f59a1b" />
          <circle cx="-1.6" cy="-1.6" r="1.6" fill="#ffd27a" />
        </g>
      </g>
    ))}
    <RedEnvelope x={58} y={120} />
    <RedEnvelope x={140} y={100} />
    <RedEnvelope x={96} y={52} />
    <rect x="48" y="178" width="104" height="12" rx="4" fill="#1f3a66" />
    <path d="M56 190h88l-10 56q-34 6-68 0Z" fill="#2c4f86" />
    <g fill="none" stroke="#e9eef7" strokeWidth="2">
      <path d="M60 206h80" />
      <path d="M68 222q8-7 16 0t16 0 16 0 16 0" />
    </g>
  </svg>
);

// Two bánh chưng tied with bamboo strings and a red bow.
const BanhChung = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 120 100" className={className} data-rise>
    <path d="M60 12l48 20-48 20-48-20Z" fill="#6aa556" />
    <path d="M12 32l48 20v40L12 72Z" fill="#3f7d36" />
    <path d="M60 52l48-20v40L60 92Z" fill="#2f6229" />
    <g stroke="#efe2b5" strokeWidth="2.2" fill="none" strokeLinecap="round">
      <path d="M36 22l48 20M84 22 36 42M36 42v40M84 42v40" />
    </g>
    <g fill="#c62a1f">
      <ellipse cx="51" cy="29" rx="8" ry="4" transform="rotate(-20 51 29)" />
      <ellipse cx="69" cy="29" rx="8" ry="4" transform="rotate(20 69 29)" />
      <circle cx="60" cy="32" r="3.2" />
    </g>
  </svg>
);

// A fan of red envelopes.
const Envelopes = () => (
  <svg viewBox="0 0 90 70" className={styles.envelopes} data-rise>
    {[
      { x: 14, rotate: -16 },
      { x: 30, rotate: -2 },
      { x: 46, rotate: 12 },
    ].map(({ x, rotate }) => (
      <g key={x} transform={`translate(${x} 22) rotate(${rotate} 15 48)`}>
        <rect width="30" height="44" rx="2" fill="#d0281d" />
        <path d="M0 0l15 12L30 0" fill="#a81d14" />
        <circle cx="15" cy="27" r="6" fill="#e8b84f" />
        <rect x="12.5" y="24.5" width="5" height="5" fill="#d0281d" />
      </g>
    ))}
  </svg>
);

// A Tết table along the top edge of the footer: the kumquat tree on the
// left, a firework battery in the middle, bánh chưng and lì xì on the right. They rise into place once.
const TetFooter = () => {
  const ref = useRef<HTMLDivElement>(null);

  useScrollAnimation(ref, ({ gsap }) => {
    gsap
      .timeline({
        scrollTrigger: { trigger: ref.current, start: 'top 95%', once: true },
      })
      .from('[data-rise]', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'back.out(1.4)',
      })
      .from(
        '[data-fruit]',
        {
          scale: 0,
          transformOrigin: '50% 50%',
          duration: 0.4,
          stagger: 0.02,
          ease: 'back.out(3)',
        },
        '-=0.5'
      );
  });

  return (
    <div ref={ref} className={styles.scene} aria-hidden="true">
      <KumquatTree />
      <Launcher auto="view" />
      <div className={styles.table}>
        <BanhChung className={styles.banhChung} />
        <BanhChung className={styles.banhChungSmall} />
        <Envelopes />
      </div>
    </div>
  );
};

export default TetFooter;
