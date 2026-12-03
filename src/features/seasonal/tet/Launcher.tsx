'use client';

import { useParams } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';

import { launch, prefersReducedMotion } from './fireworks';
import styles from './tet.module.scss';

const tubes = [12, 34, 56];
const label = { vi: 'Bắn pháo hoa', en: 'Launch fireworks' };

// A red-and-gold firework battery. Each click fires a volley, one rocket per
// tube; `auto` fires a show on load or when it scrolls into view.
const Launcher = ({ auto }: { auto: 'load' | 'view' }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const { locale } = useParams<{ locale?: string }>();

  const fire = useCallback((volleys: number) => {
    if (prefersReducedMotion()) return;
    for (let volley = 0; volley < volleys; volley++) {
      tubes.forEach((_, tube) => {
        const delay = volley * 1400 + tube * 220;
        setTimeout(() => {
          const button = ref.current;
          if (!button?.isConnected) return;
          const box = button.getBoundingClientRect();
          launch(box.left + box.width * (0.24 + tube * 0.26), box.top);
          // Recoil and muzzle flash on the tube that fired.
          button
            .querySelectorAll('[data-tube]')
            [tube]?.animate(
              [
                { transform: 'translateY(0)' },
                { transform: 'translateY(3px)' },
                { transform: 'translateY(0)' },
              ],
              { duration: 260 }
            );
          button
            .querySelectorAll('[data-flash]')
            [tube]?.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], {
              duration: 320,
            });
        }, delay);
      });
    }
  }, []);

  useEffect(() => {
    if (auto === 'load') {
      const id = setTimeout(() => fire(3), 1400);
      return () => clearTimeout(id);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        fire(2);
        observer.disconnect();
      },
      { threshold: 0.8 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [auto, fire]);

  const text = locale === 'en' ? label.en : label.vi;

  return (
    <button
      ref={ref}
      type="button"
      className={styles.launcher}
      aria-label={text}
      title={text}
      onClick={() => fire(1)}
    >
      <svg viewBox="0 0 84 72" aria-hidden="true">
        {tubes.map((x) => (
          <g key={x} data-tube>
            <rect x={x} y="8" width="16" height="32" fill="#d9382a" />
            <rect x={x} y="16" width="16" height="3" fill="#e8b84f" />
            <rect x={x} y="30" width="16" height="3" fill="#e8b84f" />
            <ellipse cx={x + 8} cy="8" rx="8" ry="3" fill="#5a130d" />
          </g>
        ))}
        {tubes.map((x) => (
          <circle
            key={x}
            data-flash
            cx={x + 8}
            cy="5"
            r="7"
            fill="#ffd166"
            opacity="0"
          />
        ))}
        <rect x="2" y="38" width="80" height="6" rx="2" fill="#e8b84f" />
        <rect x="4" y="44" width="76" height="26" rx="3" fill="#b3261e" />
        <circle cx="42" cy="57" r="7" fill="#e8b84f" />
        <rect x="40" y="55" width="4" height="4" fill="#b3261e" />
        <path
          d="M80 50c6 0 6 8 1 10"
          fill="none"
          stroke="#6b4a35"
          strokeWidth="1.5"
        />
      </svg>
    </button>
  );
};

export const HeroLauncher = () => <Launcher auto="load" />;

export default Launcher;
