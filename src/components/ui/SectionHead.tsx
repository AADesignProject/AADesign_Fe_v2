import type { ReactNode } from 'react';

import styles from './SectionHead.module.scss';

type Props = {
  eyebrow?: string;
  title: string;
  lead?: string;
  action?: ReactNode;
  as?: 'h1' | 'h2';
  tone?: 'light' | 'dark';
  id?: string;
};

// Eyebrow + serif title (+ lead, + an action aligned right on desktop).
const SectionHead = ({
  eyebrow,
  title,
  lead,
  action,
  as: Tag = 'h2',
  tone = 'light',
  id,
}: Props) => (
  <div className={`${styles.head} ${tone === 'dark' ? styles.dark : ''}`}>
    <div className={styles.text}>
      {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
      <Tag id={id} className={Tag === 'h1' ? styles.display : styles.title}>
        {title}
      </Tag>
      {lead && <p className={styles.lead}>{lead}</p>}
    </div>
    {action && <div className={styles.action}>{action}</div>}
  </div>
);

export default SectionHead;
