'use client';

import { usePathname } from 'next/navigation';
import type { CSSProperties } from 'react';

import { isLowEnd } from './fireworks';
import styles from './tet.module.scss';

// Peach (pink) and apricot (yellow) petals, spread evenly without randomness.
const petals = Array.from({ length: 22 }, (_, index) => ({
  '--x': `${(index * 61.8) % 100}%`,
  '--delay': `${((index * 0.83) % 5).toFixed(2)}s`,
  '--fall': `${8 + (index % 4)}s`,
  '--size': `${15 + ((index * 7) % 11)}px`,
  '--sway': `${index % 2 ? 48 : -48}px`,
})) as CSSProperties[];

// Falls once over the viewport, again on every page the visitor opens.
// Only rendered in the browser (after the season check), so reading the
// device here is safe; weak devices get 8 petals.
const TetPage = () => {
  const pathname = usePathname();
  const count = isLowEnd() ? 8 : petals.length;
  return (
    <div key={pathname} className={styles.petals} aria-hidden="true">
      {petals.slice(0, count).map((style, index) => (
        <span key={index} style={style}>
          <i />
        </span>
      ))}
    </div>
  );
};

export default TetPage;
