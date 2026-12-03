'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { IoChevronBack, IoChevronForward, IoClose } from 'react-icons/io5';

import { fmt } from '@/lib/i18n';
import { resolveImageUrl } from '@/lib/images';

import styles from './ProjectGallery.module.scss';

type Props = {
  images: Array<{ src: string; alt: string }>;
  text: {
    openImage: string;
    close: string;
    previous: string;
    next: string;
    dialogLabel: string;
  };
};

// Every 3 photos: one full width, then a pair (see the stylesheet).
const isFull = (index: number) => index % 3 === 0;

// Every photo laid out on the page, magazine style; a click opens it full
// screen in a native <dialog> (focus stays inside, Esc closes) where the
// arrows step through the rest.
const ProjectGallery = ({ images, text }: Props) => {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const go = (next: number) => setIndex((next + images.length) % images.length);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  const current = images[index];

  return (
    <>
      <ul className={styles.grid}>
        {images.map((image, i) => (
          <li key={image.src} data-reveal>
            <button
              type="button"
              className={styles.photo}
              onClick={() => {
                setIndex(i);
                setOpen(true);
              }}
              aria-label={fmt(text.openImage, { index: i + 1 })}
            >
              <Image
                src={resolveImageUrl(image.src)}
                alt={image.alt}
                fill
                sizes={
                  isFull(i)
                    ? '(max-width: 1440px) 100vw, 1300px'
                    : '(max-width: 640px) 100vw, (max-width: 1440px) 50vw, 650px'
                }
                preload={i === 0}
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className={styles.lightbox}
        aria-label={text.dialogLabel}
        onClose={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') go(index - 1);
          if (event.key === 'ArrowRight') go(index + 1);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
        data-lenis-prevent
      >
        {open && current && (
          <>
            <div className={styles.lightboxImage} key={current.src}>
              <Image
                src={resolveImageUrl(current.src)}
                alt={current.alt}
                fill
                sizes="(max-width: 1440px) 92vw, 1320px"
              />
            </div>
            <p className={styles.counter}>
              {index + 1} / {images.length}
            </p>
            <button
              type="button"
              className={styles.close}
              onClick={() => setOpen(false)}
              aria-label={text.close}
              autoFocus
            >
              <IoClose aria-hidden="true" />
            </button>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.prev}`}
                  onClick={() => go(index - 1)}
                  aria-label={text.previous}
                >
                  <IoChevronBack aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.next}`}
                  onClick={() => go(index + 1)}
                  aria-label={text.next}
                >
                  <IoChevronForward aria-hidden="true" />
                </button>
              </>
            )}
          </>
        )}
      </dialog>
    </>
  );
};

export default ProjectGallery;
