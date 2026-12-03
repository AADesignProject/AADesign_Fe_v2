import Image from 'next/image';

import Button from '@/components/ui/Button';
import Parallax from '@/components/ui/Parallax';
import SectionHead from '@/components/ui/SectionHead';
import testimonials from '@/content/testimonials.json';
import Stats from '@/features/shared/Stats';
import Testimonials from '@/features/home/Testimonials';
import type { Dictionary } from '@/lib/dictionary';
import { localePath, type Locale } from '@/lib/i18n';
import { resolveImageUrl } from '@/lib/images';

import styles from './home.module.scss';

type SectionProps = { dict: Dictionary; locale: Locale };

export const HomeIntro = ({ dict, locale }: SectionProps) => (
  <section className={styles.intro}>
    <div className={`${styles.inner} ${styles.introGrid}`}>
      <h2 className={styles.introTitle} data-reveal>
        {dict.home.intro.title}
      </h2>
      <p className={styles.introText} data-reveal>
        {dict.home.intro.description}
      </p>
      <Stats dict={dict} locale={locale} className={styles.introStats} />
    </div>
  </section>
);

// One photo per service (finished AA Design work, no stock photography).
const serviceImages: Record<string, string> = {
  interior: '/images/project/biet_thu_au_co/1744345135863-p_trung_bay_2.webp',
  architecture: '/images/project/banners/1743410060884-coover_2_1.webp',
  all: '/images/project/banners/1743410060872-coover_3.webp',
};

export const HomeServices = ({ dict, locale }: SectionProps) => (
  <section className={styles.services}>
    <div className={styles.inner}>
      <SectionHead
        eyebrow={dict.home.services.eyebrow}
        title={dict.home.services.title}
        action={
          <Button href={localePath(locale, '/services')} variant="link">
            {dict.home.services.more}
          </Button>
        }
      />
      <ul className={styles.serviceGrid}>
        {dict.services.items.map((service) => (
          <li key={service.id} data-reveal>
            <a
              href={`${localePath(locale, '/services')}#${service.id}`}
              className={styles.service}
            >
              <span className={styles.serviceFrame}>
                <Image
                  src={resolveImageUrl(serviceImages[service.id])}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                />
              </span>
              <h3>{service.title}</h3>
              <p>{service.summary}</p>
              <span className={styles.serviceMore}>
                {dict.home.services.detail}
                <span aria-hidden="true"> →</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export const HomeFounder = ({ dict, locale }: SectionProps) => {
  const text = dict.home.founder;

  return (
    <section className={styles.founder}>
      <div className={`${styles.inner} ${styles.founderGrid}`}>
        <Parallax className={styles.founderMedia}>
          <Image
            src={resolveImageUrl(
              '/images/project/biet_thu_au_co/1744345135709-p_tho_4.webp'
            )}
            alt={text.imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
          />
        </Parallax>
        <div className={styles.founderBody}>
          <SectionHead
            eyebrow={text.eyebrow}
            title={text.title}
            lead={text.description}
          />
          <blockquote className={styles.quote} data-reveal>
            <p>“{text.quote}”</p>
            <footer>
              <strong>{text.name}</strong>
              <span>{text.role}</span>
            </footer>
          </blockquote>
          <Button href={localePath(locale, '/profile')} variant="outline">
            {text.more}
          </Button>
        </div>
      </div>
    </section>
  );
};

type Testimonial = { name: string; project?: string; vi: string; en: string };

// Real client words only: nothing renders until the studio adds some to
// src/content/testimonials.json.
export const HomeTestimonials = ({ dict, locale }: SectionProps) => {
  const items = testimonials as Testimonial[];
  if (items.length === 0) return null;

  return (
    <section className={styles.testimonials}>
      <div className={styles.inner}>
        <SectionHead
          eyebrow={dict.home.testimonials.eyebrow}
          title={dict.home.testimonials.title}
        />
        <Testimonials
          items={items.map((item) => ({
            quote: item[locale],
            name: item.name,
            project: item.project,
          }))}
          prev={dict.home.testimonials.prev}
          next={dict.home.testimonials.next}
        />
      </div>
    </section>
  );
};
