'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { IoClose, IoMenu } from 'react-icons/io5';

import { email, phoneNumber, phoneNumberHref } from '@/content/site';
import { SeasonDecor } from '@/features/seasonal/Season';
import type { Dictionary } from '@/lib/dictionary';
import { localePath, stripLocale, type Locale } from '@/lib/i18n';

import LanguageSwitch from './LanguageSwitch';
import styles from './Header.module.scss';

// Pages that open on a full-bleed photo: the header floats transparent over it.
const heroPaths = ['/'];
// Header stays put near the top, then hides on scroll down / shows on scroll up.
const HIDE_AFTER = 120;
const SCROLL_STEP = 6;
const MOBILE_MAX = 1024;

const useScrollHeader = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setIsScrolled(y > 8);

      if (y < HIDE_AFTER) {
        setIsHidden(false);
        lastY = y;
        return;
      }

      const delta = y - lastY;
      if (Math.abs(delta) < SCROLL_STEP) return;
      setIsHidden(delta > 0);
      lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return { isScrolled, isHidden, reveal: () => setIsHidden(false) };
};

type Props = {
  locale: Locale;
  nav: Dictionary['nav'];
  aria: Dictionary['aria'];
  switchTo: string;
  hours: string;
};

const Header = ({ locale, nav, aria, switchTo, hours }: Props) => {
  const path = stripLocale(usePathname() ?? '/');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isScrolled, isHidden, reveal } = useScrollHeader();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isOverlay = heroPaths.includes(path) && !isScrolled && !isMenuOpen;
  const links = [
    { label: nav.profile, path: '/profile' },
    { label: nav.construction, path: '/construction' },
    { label: nav.services, path: '/services' },
    { label: nav.contact, path: '/contact' },
  ];
  const isActive = (linkPath: string) =>
    path === linkPath || path.startsWith(`${linkPath}/`);

  // Close the menu and bring the header back whenever the page changes.
  useEffect(() => {
    setIsMenuOpen(false);
    reveal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  // Full-screen menu: lock page scroll, trap focus, close on Esc / desktop width.
  useEffect(() => {
    if (!isMenuOpen) return;

    const root = document.documentElement;
    const toggle = toggleRef.current;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        ) ?? []
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const handleResize = () => {
      if (window.innerWidth > MOBILE_MAX) setIsMenuOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      root.style.overflow = previousOverflow;
      toggle?.focus();
    };
  }, [isMenuOpen]);

  const home = localePath(locale, '/');
  const contact = localePath(locale, '/contact');

  return (
    <>
      <header
        className={`${styles.header} ${isOverlay ? styles.overlay : ''} ${
          isHidden && !isMenuOpen ? styles.hidden : ''
        }`}
        // Lets sticky bars below (e.g. project filters) slide up with it.
        data-hidden={(isHidden && !isMenuOpen) || undefined}
      >
        <div className={styles.bar}>
          <Link href={home} className={styles.logo}>
            AA Design
          </Link>
          <nav className={styles.nav} aria-label={aria.mainNavigation}>
            {links.map((link) => (
              <Link
                key={link.path}
                href={localePath(locale, link.path)}
                aria-current={isActive(link.path) ? 'page' : undefined}
                className={`${styles.navLink} ${isActive(link.path) ? styles.active : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className={styles.tools}>
            <a href={`tel:${phoneNumberHref}`} className={styles.phone}>
              {phoneNumber}
            </a>
            <div className={styles.language}>
              <LanguageSwitch locale={locale} switchTo={switchTo} />
            </div>
            {path !== '/contact' && (
              <Link href={contact} className={styles.cta}>
                {nav.cta}
              </Link>
            )}
            <button
              ref={toggleRef}
              type="button"
              className={styles.menuButton}
              onClick={() => setIsMenuOpen(true)}
              aria-label={aria.openMenu}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              <IoMenu size={28} aria-hidden="true" />
            </button>
          </div>
        </div>
        <SeasonDecor slot="header" />
      </header>

      {/* Outside <header>: a transformed ancestor would break position: fixed. */}
      {isMenuOpen && (
        <div
          id="mobile-menu"
          ref={menuRef}
          className={styles.menu}
          role="dialog"
          aria-modal="true"
          aria-label={aria.mobileMenu}
          data-lenis-prevent
        >
          <div className={styles.menuTop}>
            <Link
              href={home}
              className={styles.menuLogo}
              onClick={() => setIsMenuOpen(false)}
            >
              AA Design
            </Link>
            <button
              ref={closeRef}
              type="button"
              className={styles.menuClose}
              onClick={() => setIsMenuOpen(false)}
              aria-label={aria.close}
            >
              <IoClose size={32} aria-hidden="true" />
            </button>
          </div>
          <nav className={styles.menuNav} aria-label={aria.mobileMenu}>
            {links.map((link, index) => (
              <Link
                key={link.path}
                href={localePath(locale, link.path)}
                aria-current={isActive(link.path) ? 'page' : undefined}
                className={`${styles.menuLink} ${isActive(link.path) ? styles.active : ''}`}
                style={{ ['--i' as string]: index }}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className={styles.menuFoot}>
            <Link
              href={contact}
              className={styles.menuCta}
              onClick={() => setIsMenuOpen(false)}
            >
              {nav.cta}
            </Link>
            <LanguageSwitch locale={locale} switchTo={switchTo} />
            <div className={styles.menuContact}>
              <a href={`tel:${phoneNumberHref}`}>{phoneNumber}</a>
              <a href={`mailto:${email}`}>{email}</a>
              <p>{`${nav.hours}: ${hours}`}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
