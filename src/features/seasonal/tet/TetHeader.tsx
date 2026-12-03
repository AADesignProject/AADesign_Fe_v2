import type { CSSProperties } from 'react';

import styles from './tet.module.scss';

// A red silk lantern on a cord. 60 x 170 units, hung from its top edge.
export const Lantern = () => (
  <svg viewBox="0 0 60 170" className={styles.lanternSvg}>
    <defs>
      <radialGradient id="tet-lantern-silk" cx="38%" cy="38%" r="70%">
        <stop offset="0" stopColor="#f2583f" />
        <stop offset="0.6" stopColor="#c9241a" />
        <stop offset="1" stopColor="#8e140c" />
      </radialGradient>
    </defs>
    <line x1="30" y1="0" x2="30" y2="40" stroke="#c9952f" strokeWidth="1.5" />
    <rect x="18" y="37" width="24" height="9" rx="2" fill="#d9a53a" />
    <ellipse cx="30" cy="75" rx="27" ry="30" fill="url(#tet-lantern-silk)" />
    <g fill="none" stroke="#7a120b" strokeOpacity="0.5">
      <ellipse cx="30" cy="75" rx="18" ry="30" />
      <ellipse cx="30" cy="75" rx="8" ry="30" />
    </g>
    <path d="M4 75h52" stroke="#e8b84f" strokeWidth="2" />
    <ellipse cx="21" cy="62" rx="5" ry="11" fill="#fff" opacity="0.2" />
    <rect x="18" y="103" width="24" height="9" rx="2" fill="#d9a53a" />
    <circle cx="30" cy="115" r="3.5" fill="#d9a53a" />
    <g stroke="#e0b04a" strokeWidth="1.5" strokeLinecap="round">
      {[24, 27, 30, 33, 36].map((x) => (
        <line key={x} x1={x} y1="117" x2={x + (x - 30) * 0.5} y2="158" />
      ))}
    </g>
  </svg>
);

const bulbs = ['#ff4d3d', '#ffd166', '#fff1c1', '#ff8fb1', '#ffb347'];

// Fairy lights draped in 100px swags along the header's bottom edge; each
// swag carries two bulbs that twinkle out of step with their neighbours.
const StringLights = () => (
  <div className={styles.lights}>
    {Array.from({ length: 48 }, (_, index) => (
      <span key={index} className={styles.swag}>
        <svg viewBox="0 0 100 24" preserveAspectRatio="none">
          <path d="M0 2Q50 22 100 2" vectorEffect="non-scaling-stroke" />
        </svg>
        {[0, 1].map((bulb) => (
          <i
            key={bulb}
            style={
              {
                '--bulb': bulbs[(index * 2 + bulb) % bulbs.length],
                '--delay': `${(((index * 2 + bulb) * 0.37) % 1.6).toFixed(2)}s`,
              } as CSSProperties
            }
          />
        ))}
      </span>
    ))}
  </div>
);

// Fairy lights along the header's bottom edge, and a lantern in each page
// gutter. They move with the header when it hides on scroll.
const TetHeader = () => (
  <div className={styles.lanterns} aria-hidden="true">
    <StringLights />
    <span className={styles.lanternLeft}>
      <Lantern />
    </span>
    <span className={styles.lanternRight}>
      <Lantern />
    </span>
  </div>
);

export default TetHeader;
