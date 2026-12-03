'use client';

import { usePathname } from 'next/navigation';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import {
  BsChatDotsFill,
  BsFillTelephoneFill,
  BsRobot,
  BsXLg,
} from 'react-icons/bs';

import { phoneNumber, phoneNumberHref, zaloHref } from '@/content/site';
import ChatWidget from '@/features/chat/ChatWidget';
import type { Dictionary } from '@/lib/dictionary';
import { fmt, stripLocale } from '@/lib/i18n';

import styles from './FloatingContact.module.scss';

// One button that fans out Zalo / call / chat from the bottom up. On
// /contact (which already lists Zalo and phone) it opens the chat directly.
const FloatingContact = ({
  text,
  chat,
}: {
  text: Dictionary['floatingContact'];
  chat: Dictionary['chat'];
}) => {
  const onContact = stripLocale(usePathname() ?? '/') === '/contact';
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  // The hint bubble shows once, until the visitor first uses the button.
  const [used, setUsed] = useState(false);
  const mainRef = useRef<HTMLButtonElement>(null);

  // Other parts of the page (e.g. the FAQ sheet) can open the chat.
  useEffect(() => {
    const openChat = () => {
      setMenuOpen(false);
      setChatOpen(true);
    };
    window.addEventListener('chat:open', openChat);
    return () => window.removeEventListener('chat:open', openChat);
  }, []);

  const closeAll = () => {
    setMenuOpen(false);
    setChatOpen(false);
    mainRef.current?.focus();
  };

  const onMain = () => {
    setUsed(true);
    if (menuOpen || chatOpen) closeAll();
    else if (onContact) setChatOpen(true);
    else setMenuOpen(true);
  };

  const openChat = () => {
    setMenuOpen(false);
    setChatOpen(true);
  };

  const active = menuOpen || chatOpen;

  return (
    <nav
      className={styles.stack}
      aria-label={text.label}
      data-open={menuOpen || undefined}
      onKeyDown={(event) => event.key === 'Escape' && menuOpen && closeAll()}
    >
      {!onContact && (
        <>
          {/* Tap outside to close; Escape is handled on the nav. */}
          <div className={styles.scrim} aria-hidden="true" onClick={closeAll} />
          <ul id="quick-contact" className={styles.menu} inert={!menuOpen}>
            <li style={{ '--i': 2 } as CSSProperties}>
              <a
                className={styles.item}
                href={zaloHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
              >
                <span className={styles.label}>{text.zalo}</span>
                <span className={`${styles.icon} ${styles.zalo}`}>Zalo</span>
              </a>
            </li>
            <li style={{ '--i': 1 } as CSSProperties}>
              <a
                className={styles.item}
                href={`tel:${phoneNumberHref}`}
                onClick={() => setMenuOpen(false)}
              >
                <span className={styles.label}>
                  {fmt(text.call, { phone: phoneNumber })}
                </span>
                <span className={`${styles.icon} ${styles.phone}`}>
                  <BsFillTelephoneFill aria-hidden="true" focusable="false" />
                </span>
              </a>
            </li>
            <li style={{ '--i': 0 } as CSSProperties}>
              <button type="button" className={styles.item} onClick={openChat}>
                <span className={styles.label}>{chat.open}</span>
                <span className={`${styles.icon} ${styles.chat}`}>
                  <BsRobot aria-hidden="true" focusable="false" />
                </span>
              </button>
            </li>
          </ul>
        </>
      )}

      <div className={styles.mainWrap}>
        {!used && !active && (
          <span className={styles.hint} aria-hidden="true">
            {text.hint}
          </span>
        )}
        <button
          ref={mainRef}
          type="button"
          className={styles.main}
          onClick={onMain}
          aria-expanded={active}
          aria-controls={onContact ? undefined : 'quick-contact'}
          aria-label={active ? text.close : onContact ? chat.open : text.open}
          data-active={active || undefined}
        >
          <BsChatDotsFill
            className={styles.mainIdle}
            aria-hidden="true"
            focusable="false"
          />
          <BsXLg
            className={styles.mainClose}
            aria-hidden="true"
            focusable="false"
          />
        </button>
      </div>

      <ChatWidget text={chat} open={chatOpen} onClose={closeAll} />
    </nav>
  );
};

export default FloatingContact;
