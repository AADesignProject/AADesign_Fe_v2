import Link from 'next/link';

import { email, phoneNumber, phoneNumberHref, zaloHref } from '@/content/site';
import { SeasonDecor } from '@/features/seasonal/Season';
import type { Dictionary } from '@/lib/dictionary';
import { fmt, localePath, type Locale } from '@/lib/i18n';

import styles from './Footer.module.scss';

const Footer = ({ dict, locale }: { dict: Dictionary; locale: Locale }) => {
  const links = [
    { label: dict.nav.profile, path: '/profile' },
    { label: dict.nav.construction, path: '/construction' },
    { label: dict.nav.services, path: '/services' },
    { label: dict.nav.contact, path: '/contact' },
  ];

  return (
    <footer className={styles.footer}>
      <SeasonDecor slot="footer" />
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Link href={localePath(locale, '/')} className={styles.logo}>
            AA Design
          </Link>
          <p>{dict.footer.description}</p>
        </div>

        <nav className={styles.column} aria-label={dict.footer.navigationLabel}>
          <h2>{dict.footer.titleNavigation}</h2>
          <ul>
            {links.map((link) => (
              <li key={link.path}>
                <Link href={localePath(locale, link.path)}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className={styles.column}>
          <h2>{dict.footer.titleContact}</h2>
          <ul>
            <li>
              <a href={`tel:${phoneNumberHref}`} className={styles.phone}>
                {phoneNumber}
              </a>
            </li>
            <li>
              <a href={`mailto:${email}`}>{email}</a>
            </li>
            <li>
              <a href={zaloHref} target="_blank" rel="noopener noreferrer">
                {dict.common.zalo}
              </a>
            </li>
            <li>
              <span>{dict.footer.location}</span>
            </li>
          </ul>
        </address>
      </div>

      <div className={styles.legal}>
        <p>{fmt(dict.footer.copyright, { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
};

export default Footer;
