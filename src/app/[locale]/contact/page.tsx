import type { Metadata } from 'next';
import Image from 'next/image';
import { BsArrowUpRight } from 'react-icons/bs';

import JsonLd from '@/components/JsonLd';
import Button from '@/components/ui/Button';
import { email, phoneNumber, phoneNumberHref, zaloHref } from '@/content/site';
import ProcessSteps from '@/features/shared/ProcessSteps';
import { getDictionary } from '@/lib/dictionary';
import { fmt, type Locale } from '@/lib/i18n';
import { resolveImageUrl } from '@/lib/images';
import { breadcrumbList, pageMetadata } from '@/lib/seo';

import styles from './contact.module.scss';

type Props = { params: Promise<{ locale: string }> };

const mapEmbed =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3722.7169064245427!2d105.80781677587349!3d21.083966085879066!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135aa9463936459%3A0x6e366b579f34c4fc!2zTOG6oWMgSOG7k25nIFdlc3RsYWtl!5e0!3m2!1svi!2sus!4v1730779456521!5m2!1svi!2sus';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: '/contact',
    title: dict.seo.title_contact,
    description: dict.seo.description_contact,
  });
}

export default async function ContactPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const c = dict.contact;
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${c.officeAddressDetail}, ${c.officeAddress}`
  )}`;
  const links = [
    {
      label: dict.common.phone,
      value: phoneNumber,
      href: `tel:${phoneNumberHref}`,
    },
    { label: c.zalo, value: dict.common.zalo, href: zaloHref, external: true },
    { label: dict.common.email, value: email, href: `mailto:${email}` },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbList(locale, [
          { name: dict.nav.home, path: '/' },
          { name: dict.nav.contact, path: '/contact' },
        ])}
      />

      <section className={styles.hero}>
        <span className={styles.eyebrow}>{c.eyebrow}</span>
        <h1>{c.title}</h1>
        <p>{c.description}</p>
        <div className={styles.actions}>
          <Button
            href={`tel:${phoneNumberHref}`}
            aria-label={fmt(dict.common.call, { phone: phoneNumber })}
          >
            {phoneNumber}
          </Button>
          <Button href={zaloHref} variant="outline">
            {dict.common.zalo}
          </Button>
        </div>
      </section>

      {/* TODO(lead-form): the project enquiry form (email to the studio and
          an auto-reply to the client) goes here, posting to /api/contact. */}
      <section className={styles.main}>
        <div className={styles.reach}>
          <h2>{c.reachTitle}</h2>
          <p className={styles.person}>{c.personName}</p>
          <ul className={styles.details}>
            {links.map(({ label, value, href, external }) => (
              <li key={label} data-reveal>
                <a
                  className={styles.row}
                  href={href}
                  {...(external && {
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  })}
                >
                  <span className={styles.label}>{label}</span>
                  <span className={styles.value}>{value}</span>
                  <BsArrowUpRight
                    className={styles.arrow}
                    aria-hidden="true"
                    focusable="false"
                  />
                </a>
              </li>
            ))}
            <li data-reveal>
              <div className={styles.row}>
                <span className={styles.label}>{dict.common.office}</span>
                <address className={styles.value}>
                  <span>{c.officeAddressDetail}</span>
                  <span>{c.officeAddress}</span>
                  <a
                    className={styles.mapLink}
                    href={mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {c.openInMaps}
                  </a>
                </address>
              </div>
            </li>
            <li data-reveal>
              <div className={styles.row}>
                <span className={styles.label}>{dict.nav.hours}</span>
                <span className={styles.value}>{c.hours}</span>
              </div>
            </li>
          </ul>
        </div>
        <div className={styles.photo}>
          <Image
            src={resolveImageUrl(
              '/images/project/ai_phu_gia/1744446960194-p_khach_3.webp'
            )}
            alt={c.photoAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
          />
        </div>
      </section>

      <section className={styles.map}>
        <iframe
          src={mapEmbed}
          title={c.mapTitle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          sandbox="allow-scripts allow-same-origin allow-popups"
          allowFullScreen
        />
      </section>

      <ProcessSteps dict={dict} />
    </>
  );
}
