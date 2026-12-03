'use client';

import { type CSSProperties, type PointerEvent, useRef } from 'react';
import { BsChatDotsFill, BsQuestionLg, BsXLg } from 'react-icons/bs';

import type { Dictionary } from '@/lib/dictionary';

import styles from './Faq.module.scss';

// The section is just a button; the questions live in a bottom sheet
// (<dialog>), so every answer is still in the HTML.
const Faq = ({ text }: { text: Dictionary['faq'] }) => {
  const sheetRef = useRef<HTMLDialogElement>(null);

  const open = (index: number) => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    sheet.querySelectorAll('details').forEach((details, i) => {
      details.open = i === index;
    });
    sheet.showModal();
  };

  const close = () => sheetRef.current?.close();

  // Swipe down on the sheet's header to close it, like an iOS sheet.
  const dragRef = useRef<{ start: number; y: number; t: number; v: number }>(
    null
  );

  const onDragStart = (event: PointerEvent<HTMLElement>) => {
    if ((event.target as Element).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      start: event.clientY,
      y: event.clientY,
      t: event.timeStamp,
      v: 0,
    };
    sheetRef.current?.style.setProperty('transition', 'none');
  };

  const onDragMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const sheet = sheetRef.current;
    if (!drag || !sheet) return;
    drag.v = (event.clientY - drag.y) / Math.max(1, event.timeStamp - drag.t);
    drag.y = event.clientY;
    drag.t = event.timeStamp;
    sheet.style.transform = `translateY(${Math.max(0, drag.y - drag.start)}px)`;
  };

  const onDragEnd = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const sheet = sheetRef.current;
    if (!drag || !sheet) return;
    dragRef.current = null;
    const distance = drag.y - drag.start;
    // A flick counts only if the finger was still moving when released.
    const flick = drag.v > 0.5 && event.timeStamp - drag.t < 100;
    // Dropping the inline styles lets the CSS transition carry the sheet
    // from where the finger left it, either back up or out.
    sheet.style.removeProperty('transition');
    sheet.style.removeProperty('transform');
    if (distance > sheet.offsetHeight / 4 || (flick && distance > 24)) close();
  };

  const askAssistant = () => {
    close();
    // ChatWidget listens for this and opens itself.
    window.dispatchEvent(new Event('chat:open'));
  };

  return (
    <section className={styles.faq} aria-labelledby="faq-title">
      <div className={styles.inner}>
        <div data-reveal>
          <span className={styles.eyebrow}>{text.eyebrow}</span>
          <h2 id="faq-title" className={styles.title}>
            {text.title}
          </h2>
          <p className={styles.lead}>{text.lead}</p>
          <button
            type="button"
            className={styles.trigger}
            onClick={() => open(0)}
            aria-haspopup="dialog"
          >
            <span className={styles.badge} aria-hidden="true">
              <BsQuestionLg focusable="false" />
            </span>
            {text.open}
            <span className={styles.count} aria-hidden="true">
              {text.items.length}
            </span>
          </button>
        </div>
      </div>

      <dialog
        ref={sheetRef}
        className={styles.sheet}
        aria-labelledby="faq-sheet-title"
        // Lenis must not hijack the wheel inside the sheet.
        data-lenis-prevent
        onClick={(event) => event.target === event.currentTarget && close()}
      >
        <div className={styles.panel}>
          <header
            className={styles.head}
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
          >
            <span className={styles.grabber} aria-hidden="true" />
            <h2 id="faq-sheet-title" className={styles.sheetTitle}>
              {text.title}
            </h2>
            <button
              type="button"
              className={styles.close}
              onClick={close}
              aria-label={text.close}
            >
              <BsXLg aria-hidden="true" focusable="false" />
            </button>
          </header>

          <div className={styles.list}>
            {text.items.map((item, index) => (
              <details
                key={item.question}
                name="faq"
                style={{ '--i': index } as CSSProperties}
              >
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>

          <div
            className={styles.ask}
            style={{ '--i': text.items.length } as CSSProperties}
          >
            <p>{text.askLead}</p>
            <button type="button" onClick={askAssistant}>
              <BsChatDotsFill aria-hidden="true" focusable="false" />
              {text.ask}
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
};

export default Faq;
