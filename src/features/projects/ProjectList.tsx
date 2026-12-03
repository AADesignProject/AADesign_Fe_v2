'use client';

import { type CSSProperties, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';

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

// Every 7 cards: one wide card opens the first row, another closes the second.
const isWide = (index: number) => index % 7 === 0 || index % 7 === 3;

// Cards glide to their new places when a filter changes (View Transitions
// API). Browsers without it, or visitors who prefer less motion, just swap.
const animate = (update: () => void) => {
  if (
    !document.startViewTransition ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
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

  const tab = (value: ProjectType | '', label: string) => (
    <button
      key={label}
      type="button"
      className={`${styles.tab} ${scope === value ? styles.active : ''}`}
      aria-pressed={scope === value}
      onClick={() => animate(() => setScope(value))}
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
        <div
          className={styles.tabs}
          role="group"
          aria-label={text.filters.scope}
        >
          {tab('', text.filters.all)}
          {scopes.map((type) => tab(type, types[type]))}
        </div>

        <div className={styles.side}>
          <label className={styles.select}>
            <span>{text.filters.location}</span>
            <select
              value={city}
              onChange={(event) => {
                const value = event.target.value;
                animate(() => setCity(value));
              }}
            >
              <option value="">{text.filters.all}</option>
              {cities.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <p className={styles.count} aria-live="polite">
            {fmt(text.count, { count: visible.length })}
          </p>
          {(scope || city) && (
            <button
              type="button"
              className={styles.reset}
              onClick={() =>
                animate(() => {
                  setScope('');
                  setCity('');
                })
              }
            >
              {text.filters.reset}
            </button>
          )}
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className={styles.grid}>
          {visible.map(({ project, alt }, index) => (
            <li
              key={project.id}
              data-wide={isWide(index) || undefined}
              // Names must not start with a digit; ids are hex.
              style={{ viewTransitionName: `p-${project.id}` } as CSSProperties}
            >
              <ProjectCard
                project={project}
                href={localePath(locale, `/construction/${project.slug}`)}
                typeLabel={types[project.type]}
                alt={alt}
                cta={text.view}
                sizes={
                  isWide(index)
                    ? '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 66vw'
                    : undefined
                }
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
