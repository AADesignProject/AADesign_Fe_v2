'use client';

import { useState } from 'react';
import { BsChevronLeft, BsChevronRight } from 'react-icons/bs';

import styles from './home.module.scss';

type Item = { quote: string; name: string; project?: string };

// One large quote at a time; the arrows step through them (no autoplay).
// Every quote stays in the HTML, the others are just hidden.
const Testimonials = ({
  items,
  prev,
  next,
}: {
  items: Item[];
  prev: string;
  next: string;
}) => {
  const [index, setIndex] = useState(0);
  const go = (step: number) =>
    setIndex((current) => (current + step + items.length) % items.length);

  return (
    <div className={styles.testimonial}>
      <div aria-live="polite">
        {items.map((item, i) => (
          <figure key={item.name} hidden={i !== index}>
            <blockquote>
              <p>“{item.quote}”</p>
            </blockquote>
            <figcaption>
              <strong>{item.name}</strong>
              {item.project && <span>{item.project}</span>}
            </figcaption>
          </figure>
        ))}
      </div>

      {items.length > 1 && (
        <div className={styles.testimonialNav}>
          <button type="button" onClick={() => go(-1)} aria-label={prev}>
            <BsChevronLeft aria-hidden="true" focusable="false" />
          </button>
          <span aria-hidden="true">
            {index + 1} / {items.length}
          </span>
          <button type="button" onClick={() => go(1)} aria-label={next}>
            <BsChevronRight aria-hidden="true" focusable="false" />
          </button>
        </div>
      )}
    </div>
  );
};

export default Testimonials;
