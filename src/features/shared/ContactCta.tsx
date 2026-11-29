import Button from '@/components/ui/Button';
import { phoneNumber, phoneNumberHref, zaloHref } from '@/content/site';
import type { Dictionary } from '@/lib/dictionary';
import { fmt, localePath, type Locale } from '@/lib/i18n';

import styles from './ContactCta.module.scss';

type Props = {
  dict: Dictionary;
  locale: Locale;
  title?: string;
  description?: string;
};

// Closing call to action shared by every page except /contact.
const ContactCta = ({ dict, locale, title, description }: Props) => (
  <section className={styles.cta} aria-labelledby="contact-cta-title">
    <div className={styles.inner}>
      <div className={styles.text} data-reveal>
        <span className={styles.eyebrow}>{dict.cta.eyebrow}</span>
        <h2 id="contact-cta-title">{title ?? dict.cta.title}</h2>
        <p>{description ?? dict.cta.description}</p>
      </div>
      <div className={styles.actions} data-reveal>
        <Button href={localePath(locale, '/contact')} variant="light">
          {dict.nav.cta}
        </Button>
        <a
          className={styles.phone}
          href={`tel:${phoneNumberHref}`}
          aria-label={fmt(dict.common.call, { phone: phoneNumber })}
        >
          {phoneNumber}
        </a>
        <Button href={zaloHref} variant="linkLight">
          {dict.common.zalo}
        </Button>
      </div>
    </div>
  </section>
);

export default ContactCta;
