'use client';

import { useMemo, useState } from 'react';

import type { Dictionary } from '@/lib/dictionary';
import { fmt, localePath, type Locale } from '@/lib/i18n';
import type { Project, ProjectType } from '@/lib/projects';

import ProjectCard from './ProjectCard';
import styles from './ProjectList.module.scss';

export type ListItem = { project: Project; alt: string };

type Props = {
  items: ListItem[];
  locale: Locale;
  text: Dictionary['construction'];
  types: Dictionary['project']['types'];
};

// Filters live in state, not the URL: every project link is in the HTML once,
// and there are no ?query variants for Google to index.
const ProjectList = ({ items, locale, text, types }: Props) => {
  const [scope, setScope] = useState<ProjectType | ''>('');
  const [city, setCity] = useState('');

  const scopes = useMemo(
    () => [...new Set(items.map(({ project }) => project.type))],
    [items]
  );
  const cities = useMemo(
    () => [...new Set(items.map(({ project }) => project.city))],
    [items]
  );
  const visible = items.filter(
    ({ project }) =>
      (!scope || project.type === scope) && (!city || project.city === city)
  );

  const chip = (active: boolean, label: string, onClick: () => void) => (
    <button
      key={label}
      type="button"
      className={`${styles.chip} ${active ? styles.active : ''}`}
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
    </button>
  );

  return (
    <>
      <div
        className={styles.filters}
        role="group"
        aria-label={text.filters.label}
      >
        <div className={styles.group}>
          <span className={styles.groupLabel}>{text.filters.scope}</span>
          <div className={styles.chips}>
            {chip(!scope, text.filters.all, () => setScope(''))}
            {scopes.map((type) =>
              chip(scope === type, types[type], () => setScope(type))
            )}
          </div>
        </div>
        <div className={styles.group}>
          <span className={styles.groupLabel}>{text.filters.location}</span>
          <div className={styles.chips}>
            {chip(!city, text.filters.all, () => setCity(''))}
            {cities.map((name) =>
              chip(city === name, name, () => setCity(name))
            )}
          </div>
        </div>
        <p className={styles.count} aria-live="polite">
          {fmt(text.count, { count: visible.length })}
          {(scope || city) && (
            <button
              type="button"
              className={styles.reset}
              onClick={() => {
                setScope('');
                setCity('');
              }}
            >
              {text.filters.reset}
            </button>
          )}
        </p>
      </div>

      {visible.length > 0 ? (
        <ul className={styles.grid}>
          {visible.map(({ project, alt }, index) => (
            <li key={project.id}>
              <ProjectCard
                project={project}
                href={localePath(locale, `/construction/${project.slug}`)}
                typeLabel={types[project.type]}
                alt={alt}
                preload={index < 3}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>{text.empty}</p>
      )}
    </>
  );
};

export default ProjectList;
