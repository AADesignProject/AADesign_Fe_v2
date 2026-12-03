import Image from 'next/image';
import Link from 'next/link';

import { resolveImageUrl } from '@/lib/images';
import type { Project } from '@/lib/projects';

import styles from './ProjectCard.module.scss';

type Props = {
  project: Project;
  href: string;
  typeLabel: string;
  alt: string;
  sizes?: string;
  preload?: boolean;
  cta?: string; // shown over the photo on hover, e.g. "View project"
};

// Photo with name, place and scope underneath, always visible (touch,
// keyboard and hover alike). No hooks: usable from server and client code.
const ProjectCard = ({
  project,
  href,
  typeLabel,
  alt,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  preload,
  cta,
}: Props) => (
  <Link href={href} className={styles.card}>
    <span className={styles.frame}>
      <Image
        src={resolveImageUrl(project.thumbnail)}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
      />
      {cta && (
        <span className={styles.cta} aria-hidden="true">
          {cta} <span>→</span>
        </span>
      )}
    </span>
    <span className={styles.caption}>
      <span className={styles.name}>{project.name}</span>
      <span className={styles.meta}>
        <span>{project.address}</span>
        <span>{typeLabel}</span>
      </span>
    </span>
  </Link>
);

export default ProjectCard;
