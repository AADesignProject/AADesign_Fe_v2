import type { Metadata } from 'next';
import Image from 'next/image';

import JsonLd from '@/components/JsonLd';
import Button from '@/components/ui/Button';
import Parallax from '@/components/ui/Parallax';
import SectionHead from '@/components/ui/SectionHead';
import ContactCta from '@/features/shared/ContactCta';
import Stats from '@/features/shared/Stats';
import { getDictionary } from '@/lib/dictionary';
import { localePath, type Locale } from '@/lib/i18n';
import { resolveImageUrl } from '@/lib/images';
import { breadcrumbList, pageMetadata } from '@/lib/seo';

import styles from './profile.module.scss';

type Props = { params: Promise<{ locale: string }> };

// Photos of finished AA Design work (no stock photography).
const images = {
  hero: '/images/project/banners/1743410060872-coover_3.webp',
  story: '/images/project/banners/1743410060884-coover_2_1.webp',
};

const pad = (index: number) => String(index + 1).padStart(2, '0');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: '/profile',
    title: dict.seo.title_profile,
    description: dict.seo.description_profile,
  });
}

export default async function ProfilePage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const p = dict.profile;

  return (
    <>
      <JsonLd
        data={breadcrumbList(locale, [
          { name: dict.nav.home, path: '/' },
          { name: dict.nav.profile, path: '/profile' },
        ])}
      />

      <section className={styles.hero}>
        <div className={styles.heroText}>
          <span className={styles.eyebrow}>{p.hero.eyebrow}</span>
          <h1>{p.hero.title}</h1>
          <p className={styles.lead}>{p.hero.lead}</p>
          <div className={styles.signature}>
            <span>{p.hero.founder}</span>
            <strong>{p.hero.name}</strong>
            <em>{p.hero.role}</em>
          </div>
        </div>
        <Parallax className={styles.heroMedia}>
          <Image
            src={resolveImageUrl(images.hero)}
            alt={p.hero.imageAlt}
            fill
            preload
            quality={80}
            // The wide photo is cropped to a portrait arch.
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </Parallax>
      </section>

      <section className={styles.stats}>
        <div className={styles.inner}>
          <Stats dict={dict} locale={locale} />
        </div>
      </section>

      <section className={styles.story}>
        <div className={styles.inner}>
          <div className={styles.storyGrid}>
            <SectionHead eyebrow={p.story.eyebrow} title={p.story.title} />
            <div className={styles.storyBody} data-reveal>
              <p className={styles.storyLead}>{p.story.lead}</p>
              {p.story.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
          <Parallax className={styles.storyMedia}>
            <Image
              src={resolveImageUrl(images.story)}
              alt={p.story.imageAlt}
              fill
              sizes="(max-width: 1440px) 100vw, 1300px"
            />
          </Parallax>
        </div>
      </section>

      <section className={styles.philosophy}>
        <div className={styles.inner}>
          <SectionHead
            eyebrow={p.philosophy.eyebrow}
            title={p.philosophy.title}
          />
          <ol className={styles.principles}>
            {p.philosophy.items.map((item, index) => (
              <li key={item.title} data-reveal>
                <span>{pad(index)}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </li>
            ))}
          </ol>
          <blockquote className={styles.quote} data-reveal>
            <p>“{p.quote}”</p>
          </blockquote>
          <Button href={localePath(locale, '/services')} variant="outline">
            {p.servicesLink}
          </Button>
        </div>
      </section>

      <ContactCta dict={dict} locale={locale} />
    </>
  );
}
