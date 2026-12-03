import type { Metadata } from 'next';

import { phoneNumberHref } from '@/content/site';

import { localePath, type Locale } from './i18n';

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://aa-design.vn'
).replace(/\/$/, '');

// One function for canonical, hreflang, breadcrumbs and the sitemap, so they
// always agree. vi home is the bare origin (no trailing slash), as before.
export const absoluteUrl = (locale: Locale, path: string) =>
  `${siteUrl}${localePath(locale, path) === '/' ? '' : localePath(locale, path)}`;

export const absoluteAsset = (url: string) =>
  url.startsWith('http') ? url : `${siteUrl}${url}`;

const ogLocale = { vi: 'vi_VN', en: 'en_US' } as const;

type PageMeta = {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article';
};

// Builds the whole object: nested metadata (openGraph, alternates) is merged
// shallowly with the layout, so partial objects would drop fields.
export const pageMetadata = ({
  locale,
  path,
  title,
  description,
  image = '/images/our_service_bg.webp',
  type = 'website',
}: PageMeta): Metadata => {
  const fullTitle = title.includes('AA DESIGN')
    ? title
    : `${title} | AA Design`;
  const url = absoluteUrl(locale, path);
  const images = [{ url: absoluteAsset(image), alt: fullTitle }];

  return {
    title: { absolute: fullTitle },
    description,
    alternates: {
      canonical: url,
      languages: {
        vi: absoluteUrl('vi', path),
        en: absoluteUrl('en', path),
        'x-default': absoluteUrl('vi', path),
      },
    },
    openGraph: {
      siteName: 'AA Design',
      title: fullTitle,
      description,
      type,
      url,
      images,
      locale: ogLocale[locale],
      alternateLocale: ogLocale[locale === 'vi' ? 'en' : 'vi'],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: images.map((item) => item.url),
    },
  };
};

export const breadcrumbList = (
  locale: Locale,
  items: Array<{ name: string; path: string }>
) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absoluteUrl(locale, item.path),
  })),
});

// Shared @id so project pages reference this entity instead of declaring a
// second "AA Design".
export const businessId = `${siteUrl}/#business`;

// Only facts already shown on the site (footer address, phone).
// TODO(content): sameAs needs the owner's Facebook/Instagram/YouTube URLs.
export const getBusinessSchema = (locale: Locale) => [
  {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': businessId,
    name: 'AA Design',
    url: siteUrl,
    logo: `${siteUrl}/images/logo.png`,
    image: `${siteUrl}/images/logo.png`,
    telephone: phoneNumberHref,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Toà nhà Lạc Hồng Westlake',
      addressLocality: 'Phú Thượng, Tây Hồ',
      addressRegion: 'Hà Nội',
      addressCountry: 'VN',
    },
    areaServed: { '@type': 'Country', name: 'Vietnam' },
    serviceType: [
      'Architecture design',
      'Interior design',
      'Turnkey construction',
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'AA Design',
    url: siteUrl,
    inLanguage: locale,
    publisher: { '@id': businessId },
  },
];
