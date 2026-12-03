'use client';

import { useRef } from 'react';

import { useScrollAnimation } from '@/lib/gsap';

import styles from './tet.module.scss';

const Blossom = ({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <g data-blossom>
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cy="-5"
          rx="3.8"
          ry="5.2"
          transform={`rotate(${angle})`}
        />
      ))}
      <circle r="1.9" className={styles.heart} />
    </g>
  </g>
);

const blossoms = [
  { x: 226, y: 20, scale: 1.1 },
  { x: 164, y: 10, scale: 0.9 },
  { x: 206, y: 74, scale: 1.2 },
  { x: 124, y: 78, scale: 1.3 },
  { x: 164, y: 118, scale: 1 },
  { x: 62, y: 66, scale: 1.1 },
  { x: 92, y: 100, scale: 0.8 },
  { x: 38, y: 156, scale: 1.2 },
];
const buds = [
  [186, 20],
  [150, 104],
  [72, 84],
  [52, 138],
  [240, 40],
];

// A peach branch reaching into the contact card: the twig is drawn, then the
// flowers open one by one. Static (fully open) with reduced motion.
const PeachBranch = () => {
  const ref = useRef<HTMLDivElement>(null);

  useScrollAnimation(ref, ({ gsap }) => {
    gsap
      .timeline({
        scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
      })
      .fromTo(
        '[data-twig]',
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 1.4,
          stagger: 0.15,
          ease: 'power2.out',
        }
      )
      .from(
        '[data-blossom], [data-bud]',
        {
          scale: 0,
          rotate: -60,
          opacity: 0,
          transformOrigin: '50% 50%',
          duration: 0.7,
          stagger: 0.09,
          ease: 'back.out(2.2)',
        },
        '-=0.8'
      );
  });

  return (
    <div ref={ref} className={styles.branch} aria-hidden="true">
      <svg viewBox="0 0 260 180">
        <g className={styles.twigs}>
          <path
            data-twig
            pathLength={1}
            d="M262 6C220 18 196 34 168 52S118 78 92 100 56 134 38 156"
          />
          <path data-twig pathLength={1} d="M196 34C190 20 180 12 166 8" />
          <path data-twig pathLength={1} d="M140 68C146 88 150 104 162 116" />
          <path data-twig pathLength={1} d="M92 100C80 92 68 84 63 68" />
          <path data-twig pathLength={1} d="M168 52C176 66 190 72 204 74" />
        </g>
        <g className={styles.flowers}>
          {buds.map(([x, y]) => (
            <circle key={`${x}-${y}`} data-bud cx={x} cy={y} r="2.6" />
          ))}
          {blossoms.map((blossom) => (
            <Blossom key={`${blossom.x}-${blossom.y}`} {...blossom} />
          ))}
        </g>
      </svg>
    </div>
  );
};

export default PeachBranch;
