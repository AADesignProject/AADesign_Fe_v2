import Link from 'next/link';
import type { ReactNode } from 'react';

import styles from './Button.module.scss';

type Props = {
  href: string;
  children: ReactNode;
  /** solid: primary action on light; light: primary on dark/photo; link(Light): text link. */
  variant?:
    'solid' | 'light' | 'outline' | 'outlineLight' | 'link' | 'linkLight';
  className?: string;
  'aria-label'?: string;
};

// Internal paths use next/link; tel:, mailto: and external URLs a plain <a>.
const Button = ({
  href,
  children,
  variant = 'solid',
  className,
  ...rest
}: Props) => {
  const classes = `${styles.button} ${styles[variant]} ${className ?? ''}`;

  if (href.startsWith('/')) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  const external = href.startsWith('http');
  return (
    <a
      href={href}
      className={classes}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      {...rest}
    >
      {children}
    </a>
  );
};

export default Button;
