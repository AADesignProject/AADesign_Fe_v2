'use client';

import { useRef, type ReactNode } from 'react';

import { useScrollAnimation } from '@/lib/gsap';

import styles from './Parallax.module.scss';

// The child (an <Image fill>) drifts slowly against the page while its frame
// scrolls past. Static when the visitor prefers reduced motion.
const Parallax = ({
  children,
  amount = 6,
  className,
}: {
  children: ReactNode;
  amount?: number;
  className?: string;
}) => {
  const frame = useRef<HTMLDivElement>(null);

  useScrollAnimation(frame, ({ gsap, mobile }) => {
    const shift = mobile ? amount / 2 : amount;
    gsap.fromTo(
      frame.current?.firstElementChild ?? [],
      { yPercent: -shift },
      {
        yPercent: shift,
        ease: 'none',
        scrollTrigger: {
          trigger: frame.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });

  return (
    <div ref={frame} className={`${styles.frame} ${className ?? ''}`}>
      <div className={styles.layer}>{children}</div>
    </div>
  );
};

export default Parallax;
