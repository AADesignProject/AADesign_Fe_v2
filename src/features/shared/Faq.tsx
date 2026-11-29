import type { Dictionary } from '@/lib/dictionary';

import styles from './Faq.module.scss';

// <details> works without JS and keeps every answer in the HTML.
const Faq = ({ dict }: { dict: Dictionary }) => (
  <section className={styles.faq} aria-labelledby="faq-title">
    <div className={styles.inner}>
      <h2 id="faq-title" className={styles.title} data-reveal>
        {dict.faq.title}
      </h2>
      <div className={styles.list}>
        {dict.faq.items.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default Faq;
