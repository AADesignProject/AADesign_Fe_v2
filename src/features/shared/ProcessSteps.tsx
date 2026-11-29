import SectionHead from '@/components/ui/SectionHead';
import type { Dictionary } from '@/lib/dictionary';

import styles from './ProcessSteps.module.scss';

const pad = (value: number) => String(value).padStart(2, '0');

// The 5-step process: one source for home, services and contact.
const ProcessSteps = ({ dict }: { dict: Dictionary }) => (
  <section className={styles.process}>
    <div className={styles.inner}>
      <SectionHead
        eyebrow={dict.process.eyebrow}
        title={dict.process.title}
        tone="dark"
      />
      <ol className={styles.track}>
        {dict.process.items.map((step, index) => (
          <li key={step.title} className={styles.step} data-reveal>
            <span className={styles.number} aria-hidden="true">
              {pad(index + 1)}
            </span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default ProcessSteps;
