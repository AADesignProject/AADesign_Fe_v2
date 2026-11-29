import type { MetadataRoute } from 'next';

import { getProjects } from '@/lib/projects';
import { absoluteUrl, siteUrl } from '@/lib/seo';

// Bump this when the main pages' content really changes (projects use
// `updatedAt` in project-content.json).
const staticPagesLastmod = '2026-11-29';
const staticPages = ['/', '/profile', '/construction', '/services', '/contact'];

// Encodes each path segment so `#` and `?` in a file name stay in the path.
const encodePath = (path: string) =>
  path.split('/').map(encodeURIComponent).join('/');

// Image sitemap: lets Google Images find the photos at their plain file URLs
// (the pages point at /_next/image variants). Photos live on the image CDN
// when NEXT_PUBLIC_LINK_S3 is set (see lib/images.ts).
const imageOrigin = process.env.NEXT_PUBLIC_LINK_S3 || siteUrl;

// One entry per language version; both list each other plus x-default.
const entries = (path: string, lastModified?: string, images?: string[]) =>
  (['vi', 'en'] as const).map((locale) => ({
    url: absoluteUrl(locale, path),
    lastModified,
    alternates: {
      languages: {
        vi: absoluteUrl('vi', path),
        en: absoluteUrl('en', path),
        'x-default': absoluteUrl('vi', path),
      },
    },
    ...(images && { images }),
  }));

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticPages.flatMap((path) => entries(path, staticPagesLastmod)),
    ...getProjects('vi').flatMap((project) =>
      entries(
        `/construction/${project.slug}`,
        project.updatedAt,
        project.images.map((image) => imageOrigin + encodePath(image))
      )
    ),
  ];
}
