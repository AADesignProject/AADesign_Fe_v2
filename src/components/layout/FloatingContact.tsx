'use client';

import { usePathname } from 'next/navigation';
import { BsFillTelephoneFill } from 'react-icons/bs';

import { phoneNumber, phoneNumberHref, zaloHref } from '@/content/site';
import type { Dictionary } from '@/lib/dictionary';
import { fmt, stripLocale } from '@/lib/i18n';

import styles from './FloatingContact.module.scss';

// Quick Zalo / call buttons. Hidden on /contact, where they repeat the page.
const FloatingContact = ({ text }: { text: Dictionary['floatingContact'] }) => {
  if (stripLocale(usePathname() ?? '/') === '/contact') return null;

  return (
    <nav className={styles.stack} aria-label={text.label}>
      <a
        className={`${styles.action} ${styles.zalo}`}
        href={zaloHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={text.zalo}
      >
        <span aria-hidden="true">Zalo</span>
      </a>
      <a
        className={`${styles.action} ${styles.phone}`}
        href={`tel:${phoneNumberHref}`}
        aria-label={fmt(text.call, { phone: phoneNumber })}
      >
        <BsFillTelephoneFill aria-hidden="true" focusable="false" />
      </a>
    </nav>
  );
};

export default FloatingContact;
