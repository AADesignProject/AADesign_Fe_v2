'use client';

import { Fragment, useRef } from 'react';
import { getImageProps } from 'next/image';
import Link from 'next/link';

import Button from '@/components/ui/Button';
import type { Dictionary } from '@/lib/dictionary';
import { useScrollAnimation } from '@/lib/gsap';
import { localePath, type Locale } from '@/lib/i18n';
import { resolveImageUrl } from '@/lib/images';
import type { Project } from '@/lib/projects';

import styles from './home.module.scss';

// Portrait phones only show the middle band of the wide photo, so they get a
// pre-cropped file instead of the 1920px original.
const mobileHeroImage = '/images/hero/hero-mobile.webp';

type Props = {
  project: Project;
  text: Dictionary['home']['hero'];
  locale: Locale;
};

const HomeHero = ({ project, text, locale }: Props) => {
  const ref = useRef<HTMLElement>(null);

  // Slow zoom/drift of the photo and a gentle lift of the title on scroll.
  useScrollAnimation(ref, ({ gsap, mobile }) => {
    const scrollTrigger = {
      trigger: ref.current,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    };

    gsap.fromTo(
      '[data-hero-media]',
      { yPercent: 0, scale: 1 },
      {
        yPercent: mobile ? 4 : 8,
        scale: mobile ? 1.05 : 1.12,
        ease: 'none',
        scrollTrigger,
      }
    );
    gsap.to('[data-hero-content]', {
      yPercent: mobile ? -6 : -14,
      opacity: 0,
      ease: 'none',
      scrollTrigger,
    });
  });

  // Landscape `thumbnail` on purpose: the cover is often portrait.
  const { props: image } = getImageProps({
    src: resolveImageUrl(project.thumbnail),
    alt: `${text.imageAlt} - ${project.name}, ${project.address}`,
    width: 1920,
    height: 1200,
    quality: 80,
    loading: 'eager',
    fetchPriority: 'high',
    sizes: '100vw',
  });

  return (
    <section ref={ref} className={styles.hero}>
      <div className={styles.heroMedia} data-hero-media>
        <picture>
          <source
            media="(max-width: 767px) and (orientation: portrait)"
            srcSet={mobileHeroImage}
            type="image/webp"
          />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- alt is in `image` */}
          <img {...image} className={styles.heroImage} />
        </picture>
      </div>
      <div className={styles.heroOverlay} />
      <div className={styles.heroContent} data-hero-content>
        <h1>
          {text.titleLines.map((line, index) => (
            <Fragment key={line}>
              <span className={styles.heroLine}>
                <span style={{ ['--line' as string]: index }}>{line}</span>
              </span>{' '}
            </Fragment>
          ))}
        </h1>
        <div className={styles.heroFoot}>
          <div className={styles.heroActions}>
            <Button href={localePath(locale, '/contact')} variant="light">
              {text.primaryCta}
            </Button>
            <Button
              href={localePath(locale, '/construction')}
              variant="linkLight"
            >
              {text.secondaryCta}
            </Button>
          </div>
          <Link
            href={localePath(locale, `/construction/${project.slug}`)}
            className={styles.heroCaption}
          >
            <span>{text.metaProject}</span>
            <strong>{project.name}</strong>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
