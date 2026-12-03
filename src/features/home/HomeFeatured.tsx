import Image from 'next/image';
import Link from 'next/link';

import Button from '@/components/ui/Button';
import SectionHead from '@/components/ui/SectionHead';
import type { Dictionary } from '@/lib/dictionary';
import { fmt, localePath, type Locale } from '@/lib/i18n';
import { resolveImageUrl } from '@/lib/images';
import type { Project } from '@/lib/projects';

import { featuredGrid, featuredLead } from './featured';
import styles from './home.module.scss';

type Props = {
  projects: Project[];
  text: Dictionary['home']['featured'];
  types: Dictionary['project']['types'];
  locale: Locale;
};

const HomeFeatured = ({ projects, text, types, locale }: Props) => {
  const byId = new Map(projects.map((project) => [project.id, project]));
  const lead = byId.get(featuredLead);
  const grid = featuredGrid.flatMap((id) => byId.get(id) ?? []);

  const meta = (project: Project) => (
    <span className={styles.captionMeta}>
      <span>{project.address}</span>
      <span>{fmt(text.scopeLabel, { type: types[project.type] })}</span>
    </span>
  );
  const href = (project: Project) =>
    localePath(locale, `/construction/${project.slug}`);

  return (
    <section className={styles.featured}>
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

        {lead && (
          <Link href={href(lead)} className={styles.lead} data-reveal>
            {/* The caption names the link, so the photos stay silent. */}
            <Image
              src={resolveImageUrl(lead.thumbnail)}
              alt=""
              fill
              sizes="(max-width: 1440px) 100vw, 1440px"
            />
            <span className={styles.leadCaption}>
              <span className={styles.leadName}>{lead.name}</span>
              {meta(lead)}
            </span>
          </Link>
        )}

        <ul className={styles.featuredGrid}>
          {grid.map((project) => (
            <li key={project.id} data-reveal>
              <Link href={href(project)} className={styles.card}>
                <span className={styles.frame}>
                  <Image
                    src={resolveImageUrl(project.thumbnail)}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 100vw, 50vw"
                  />
                </span>
                <span className={styles.caption}>
                  <span className={styles.captionName}>{project.name}</span>
                  {meta(project)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default HomeFeatured;
