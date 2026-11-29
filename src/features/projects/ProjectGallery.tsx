'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { IoChevronBack, IoChevronForward, IoClose } from 'react-icons/io5';
import type { Swiper as SwiperClass } from 'swiper/types';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, FreeMode, Keyboard, Navigation, Thumbs } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';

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

// Slider + thumbnails; a click opens the photo full screen in a native
// <dialog> (focus stays inside, Esc closes). Slider and lightbox share one
// index, so closing returns to the photo you ended on.
const ProjectGallery = ({ images, text }: Props) => {
  const [main, setMain] = useState<SwiperClass | null>(null);
  const [thumbs, setThumbs] = useState<SwiperClass | null>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const go = (next: number) => {
    const target = (next + images.length) % images.length;
    setIndex(target);
    main?.slideTo(target);
  };

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  const current = images[index];

  return (
    <div className={styles.gallery}>
      <Swiper
        onSwiper={setMain}
        spaceBetween={10}
        navigation
        keyboard={{ enabled: true }}
        a11y={{ prevSlideMessage: text.previous, nextSlideMessage: text.next }}
        onSlideChange={(swiper) => setIndex(swiper.activeIndex)}
        thumbs={{ swiper: thumbs && !thumbs.destroyed ? thumbs : null }}
        modules={[A11y, FreeMode, Keyboard, Navigation, Thumbs]}
        className={styles.main}
      >
        {images.map((image, i) => (
          <SwiperSlide key={image.src}>
            <button
              type="button"
              className={styles.slide}
              onClick={() => setOpen(true)}
              aria-label={fmt(text.openImage, { index: i + 1 })}
            >
              <Image
                src={resolveImageUrl(image.src)}
                alt={image.alt}
                width={1920}
                height={1280}
                sizes="(max-width: 1440px) 100vw, 1300px"
              />
            </button>
          </SwiperSlide>
        ))}
      </Swiper>

      {images.length > 1 && (
        <Swiper
          onSwiper={setThumbs}
          spaceBetween={10}
          slidesPerView="auto"
          freeMode
          watchSlidesProgress
          modules={[FreeMode, Thumbs]}
          className={styles.thumbs}
        >
          {images.map((image) => (
            <SwiperSlide key={image.src} className={styles.thumb}>
              <Image
                src={resolveImageUrl(image.src)}
                alt=""
                width={240}
                height={160}
                sizes="120px"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      )}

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
            <div className={styles.lightboxImage}>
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
    </div>
  );
};

export default ProjectGallery;
