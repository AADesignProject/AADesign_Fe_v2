import type { Dictionary } from '@/lib/dictionary';
import { fmt, type Locale } from '@/lib/i18n';
import { getProjects } from '@/lib/projects';

import styles from './Stats.module.scss';

// One row of figures for the whole site, from `stats.items` in the locales.
// {{projects}} is counted from the portfolio, so it can never contradict the
// projects page; other figures are the studio's own numbers.
const Stats = ({
  dict,
  locale,
  className,
}: {
  dict: Dictionary;
  locale: Locale;
  className?: string;
}) => {
  const vars = {
    years: dict.stats.years,
    projects: getProjects(locale).length,
  };

  return (
    <dl className={`${styles.stats} ${className ?? ''}`}>
      {dict.stats.items.map((item) => (
        <div key={item.label} className={styles.item} data-reveal>
          <dt>{item.label}</dt>
          <dd>{fmt(item.value, vars)}</dd>
        </div>
      ))}
    </dl>
  );
};

export default Stats;
