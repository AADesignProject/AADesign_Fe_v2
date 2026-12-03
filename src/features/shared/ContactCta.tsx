import Button from '@/components/ui/Button';
import { phoneNumber, phoneNumberHref, zaloHref } from '@/content/site';
import { SeasonDecor, SeasonText } from '@/features/seasonal/Season';
import type { Dictionary } from '@/lib/dictionary';
import { fmt, localePath, type Locale } from '@/lib/i18n';

import styles from './ContactCta.module.scss';

type Props = {
  dict: Dictionary;
  locale: Locale;
  title?: string;
  description?: string;
};

// Closing call to action on every page except /contact. A light card, so it
// reads as page content and not as a second footer above the dark one.
const ContactCta = ({ dict, locale, title, description }: Props) => (
  <section className={styles.cta} aria-labelledby="contact-cta-title">
    <div className={styles.inner}>
      <SeasonDecor slot="cta" />
      <div className={styles.text} data-reveal>
        <span className={styles.eyebrow}>
          <SeasonText
            normal={dict.cta.eyebrow}
            copy={dict.seasons}
            field="ctaEyebrow"
          />
        </span>
        {/* Pages that pass their own copy keep it during a season. */}
        <h2 id="contact-cta-title">
          {title ?? (
            <SeasonText
              normal={dict.cta.title}
              copy={dict.seasons}
              field="ctaTitle"
            />
          )}
        </h2>
        <p>
          {description ?? (
            <SeasonText
              normal={dict.cta.description}
              copy={dict.seasons}
              field="ctaDescription"
            />
          )}
        </p>
      </div>
      <div className={styles.actions} data-reveal>
        <Button href={localePath(locale, '/contact')} variant="solid">
          {dict.nav.cta}
        </Button>
        <a
          className={styles.phone}
          href={`tel:${phoneNumberHref}`}
          aria-label={fmt(dict.common.call, { phone: phoneNumber })}
        >
          {phoneNumber}
        </a>
        <Button href={zaloHref} variant="link">
          {dict.common.zalo}
        </Button>
      </div>
    </div>
  </section>
);

export default ContactCta;
