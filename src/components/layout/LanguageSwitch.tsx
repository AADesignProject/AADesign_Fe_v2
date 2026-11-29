'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment } from 'react';

import { fmt, localePath, locales, stripLocale, type Locale } from '@/lib/i18n';

import styles from './LanguageSwitch.module.scss';

const labels: Record<Locale, string> = { vi: 'VIE', en: 'ENG' };

// Real links (not buttons), so crawlers can follow them to the other language.
const LanguageSwitch = ({
  locale,
  switchTo,
}: {
  locale: Locale;
  switchTo: string;
}) => {
  const path = stripLocale(usePathname() ?? '/');

  return (
    <div className={styles.switch}>
      {locales.map((item, index) => (
        <Fragment key={item}>
          {index > 0 && <span aria-hidden="true">/</span>}
          <Link
            href={localePath(item, path)}
            hrefLang={item}
            lang={item}
            aria-label={fmt(switchTo, { label: labels[item] })}
            aria-current={item === locale ? 'true' : undefined}
            className={`${styles.link} ${item === locale ? styles.active : ''}`}
          >
            {labels[item]}
          </Link>
        </Fragment>
      ))}
    </div>
  );
};

export default LanguageSwitch;
