'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import SectionHead from '@/components/ui/SectionHead';
import Button from '@/components/ui/Button';
import type { Dictionary } from '@/lib/dictionary';
import { useScrollAnimation } from '@/lib/gsap';
import { fmt, localePath, type Locale } from '@/lib/i18n';
import { resolveImageUrl } from '@/lib/images';
import type { Project } from '@/lib/projects';

import { featuredRows } from './featured';
import styles from './home.module.scss';

const shapes = {
  portrait: { ratio: '4 / 5', sizes: '(max-width: 767px) 92vw, 40vw' },
  wide: { ratio: '3 / 2', sizes: '(max-width: 767px) 100vw, 56vw' },
};

type Props = {
  projects: Project[];
  text: Dictionary['home']['featured'];
  types: Dictionary['project']['types'];
  locale: Locale;
};

const HomeFeatured = ({ projects, text, types, locale }: Props) => {
  const ref = useRef<HTMLElement>(null);

  useScrollAnimation(ref, ({ gsap, mobile }) => {
    ref.current
      ?.querySelectorAll<HTMLElement>('[data-speed]')
      .forEach((card) => {
        const shift = Number(card.dataset.speed) * (mobile ? 0.4 : 1);
        gsap.fromTo(
          card,
          { y: shift },
          {
            y: -shift,
            ease: 'none',
            // The row is the trigger: the card itself moves, which would skew
            // its own start/end positions.
            scrollTrigger: {
              trigger: card.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
  });

  const byId = new Map(projects.map((project) => [project.id, project]));

  return (
    <section ref={ref} className={styles.featured}>
      <div className={styles.inner}>
        <SectionHead
          eyebrow={text.eyebrow}
          title={text.title}
          action={
            <Button href={localePath(locale, '/construction')} variant="link">
              {text.viewAll}
            </Button>
          }
        />
        <div className={styles.featuredRows}>
          {featuredRows.map((row) => (
            <div className={styles.featuredRow} key={row[0].id}>
              {row.map((slot) => {
                const project = byId.get(slot.id);
                if (!project) return null;
                const shape = shapes[slot.shape];

                return (
                  <div
                    key={slot.id}
                    className={`${styles.card} ${slot.dropped ? styles.dropped : ''}`}
                    style={{ ['--col' as string]: slot.col }}
                    data-speed={slot.speed}
                  >
                    <Link
                      href={localePath(locale, `/construction/${project.slug}`)}
                    >
                      <span
                        className={styles.frame}
                        style={{ ['--ratio' as string]: shape.ratio }}
                      >
                        {/* The caption names the link, so the photo stays silent. */}
                        <Image
                          src={resolveImageUrl(
                            slot.shape === 'portrait'
                              ? project.cover
                              : project.thumbnail
                          )}
                          alt=""
                          fill
                          sizes={shape.sizes}
                        />
                      </span>
                      <span className={styles.caption}>
                        <span className={styles.captionName}>
                          {project.name}
                        </span>
                        <span className={styles.captionMeta}>
                          <span>{project.address}</span>
                          <span>
                            {fmt(text.scopeLabel, {
                              type: types[project.type],
                            })}
                          </span>
                        </span>
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeFeatured;
