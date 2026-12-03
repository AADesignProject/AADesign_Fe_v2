import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import JsonLd from '@/components/JsonLd';
import Button from '@/components/ui/Button';
import ProjectCard from '@/features/projects/ProjectCard';
import ProjectGallery from '@/features/projects/ProjectGallery';
import ContactCta from '@/features/shared/ContactCta';
import { getDictionary } from '@/lib/dictionary';
import { fmt, localePath, type Locale } from '@/lib/i18n';
import { resolveImageUrl } from '@/lib/images';
import {
  getImageAlt,
  getProjectPhrase,
  getProjectSeo,
} from '@/lib/project-seo';
import { getProject, getProjects, projectSlugs } from '@/lib/projects';
import {
  absoluteAsset,
  absoluteUrl,
  breadcrumbList,
  businessId,
  pageMetadata,
} from '@/lib/seo';

import styles from './detail.module.scss';

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
// Called once per locale from the parent layout: 2 x 22 pages.
export const generateStaticParams = () =>
  projectSlugs().map((slug) => ({ slug }));

const load = async (params: Props['params']) => {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  const project = getProject(locale, slug);
  if (!project) notFound();
  const dict = getDictionary(locale);
  const paragraphs = (project.description ?? '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const seo = getProjectSeo(dict, project, {
    description: paragraphs[0],
    imageCount: project.images.length,
    locale,
  });
  return { locale, dict, project, paragraphs, seo };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, project, seo } = await load(params);
  return pageMetadata({
    locale,
    path: `/construction/${project.slug}`,
    title: seo.title,
    description: seo.description,
    image: resolveImageUrl(project.thumbnail),
    type: 'article',
  });
}

export default async function ProjectPage({ params }: Props) {
  const { locale, dict, project, paragraphs, seo } = await load(params);
  const d = dict.construction.detail;
  const path = `/construction/${project.slug}`;
  const typeLabel = dict.project.types[project.type];

  const all = getProjects(locale);
  const position = all.findIndex((p) => p.id === project.id);
  const previous = all[(position - 1 + all.length) % all.length];
  const next = all[(position + 1) % all.length];
  const related = all
    .filter((p) => p.type === project.type && p.id !== project.id)
    .slice(0, 3);

  // Only facts with real data are listed; nothing shows as a placeholder.
  const facts = [
    [d.facts.type, typeLabel],
    [d.facts.location, project.address],
    [d.facts.area, project.area ? `${project.area} m²` : ''],
    [d.facts.year, project.year ? String(project.year) : ''],
    [d.facts.style, project.style ?? ''],
    [d.facts.materials, project.materials ?? ''],
  ].filter(([, value]) => value);

  const images = project.images.map((src, index) => ({
    src,
    alt: getImageAlt(dict, project, src, index),
  }));

  return (
    <article>
      <JsonLd
        data={[
          breadcrumbList(locale, [
            { name: dict.nav.home, path: '/' },
            { name: dict.nav.construction, path: '/construction' },
            { name: project.name, path },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            '@id': `${absoluteUrl(locale, path)}#project`,
            url: absoluteUrl(locale, path),
            mainEntityOfPage: absoluteUrl(locale, path),
            name: project.name,
            description: seo.description,
            inLanguage: locale,
            genre: getProjectPhrase(dict, project.type),
            ...(project.updatedAt && { dateModified: project.updatedAt }),
            image: project.images.map((src) =>
              absoluteAsset(resolveImageUrl(src))
            ),
            locationCreated: { '@type': 'Place', name: project.address },
            // Same @id as the home page node (one entity); type + name so
            // this page's JSON-LD also validates on its own.
            creator: {
              '@type': 'HomeAndConstructionBusiness',
              '@id': businessId,
              name: 'AA Design',
            },
          },
        ]}
      />

      <header className={styles.hero}>
        <Image
          src={resolveImageUrl(project.thumbnail)}
          alt={images[0]?.alt ?? project.name}
          fill
          preload
          quality={80}
          sizes="100vw"
          className={styles.heroImage}
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <nav aria-label={dict.aria.breadcrumb} className={styles.crumbs}>
            <Link href={localePath(locale, '/construction')}>{d.back}</Link>
            <span aria-hidden="true">/</span>
            <span>{typeLabel}</span>
          </nav>
          <h1>{project.name}</h1>
          <p>{project.address}</p>
        </div>
      </header>

      <section className={styles.overview}>
        <div className={styles.overviewText}>
          <span className={styles.eyebrow}>{d.overviewLabel}</span>
          <h2>{d.overviewTitle}</h2>
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {project.highlights && project.highlights.length > 0 && (
            <div className={styles.highlights}>
              <h3>{d.highlightsTitle}</h3>
              <ul>
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <dl className={styles.facts}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.gallery} aria-labelledby="gallery-title">
        <div className={styles.galleryHead}>
          <h2 id="gallery-title">{d.galleryTitle}</h2>
          <span>{fmt(d.imageCount, { count: images.length })}</span>
        </div>
        <ProjectGallery
          images={images}
          text={{
            openImage: d.openImage,
            close: dict.aria.close,
            previous: dict.aria.previousImage,
            next: dict.aria.nextImage,
            dialogLabel: d.galleryTitle,
          }}
        />
      </section>

      {/* The next project as a large photo, to carry the visitor on. */}
      <nav className={styles.pager} aria-label={dict.nav.construction}>
        <Link
          href={localePath(locale, `/construction/${previous.slug}`)}
          rel="prev"
          className={styles.prevLink}
        >
          <span aria-hidden="true">←</span> {d.previous}: {previous.name}
        </Link>
        <Link
          href={localePath(locale, `/construction/${next.slug}`)}
          rel="next"
          className={styles.nextBanner}
        >
          <Image
            src={resolveImageUrl(next.thumbnail)}
            alt=""
            fill
            sizes="(max-width: 1440px) 100vw, 1300px"
          />
          <span className={styles.nextText}>
            <span>{d.next}</span>
            <strong>{next.name}</strong>
            <em>{next.address}</em>
          </span>
          <span className={styles.nextArrow} aria-hidden="true">
            →
          </span>
        </Link>
      </nav>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <div className={styles.relatedHead}>
            <h2 id="related-title">{d.relatedTitle}</h2>
            <Button href={localePath(locale, '/construction')} variant="link">
              {d.back}
            </Button>
          </div>
          <ul className={styles.relatedGrid}>
            {related.map((item) => (
              <li key={item.id}>
                <ProjectCard
                  project={item}
                  href={localePath(locale, `/construction/${item.slug}`)}
                  typeLabel={dict.project.types[item.type]}
                  alt={`${item.name} – ${getProjectPhrase(dict, item.type)}, ${item.address}`}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <ContactCta
        dict={dict}
        locale={locale}
        title={dict.cta.similarTitle}
        description={dict.cta.similarDescription}
      />
    </article>
  );
}
