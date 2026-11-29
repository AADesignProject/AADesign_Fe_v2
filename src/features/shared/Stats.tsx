import type { Dictionary } from '@/lib/dictionary';
import { fmt, type Locale } from '@/lib/i18n';
import { getProjects } from '@/lib/projects';

import styles from './Stats.module.scss';

// One set of numbers for the whole site. Project and city counts come from the
// portfolio data, so they can never contradict the projects page.
const Stats = ({
  dict,
  locale,
  className,
}: {
  dict: Dictionary;
  locale: Locale;
  className?: string;
}) => {
  const projects = getProjects(locale);
  const counts = {
    projects: projects.length,
    cities: new Set(projects.map((project) => project.city)).size,
  };

  return (
    <ul className={`${styles.stats} ${className ?? ''}`}>
      {dict.stats.items.map((stat) => (
        <li key={stat.label} data-reveal>
          <strong>{fmt(stat.value, counts)}</strong>
          <span>{stat.label}</span>
        </li>
      ))}
    </ul>
  );
};

export default Stats;
