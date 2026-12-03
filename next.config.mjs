import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const staticContent = require('./src/content/static-content.json');

const toSlugSegment = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const getProjectSlug = (project) =>
  toSlugSegment([project.name, project.address].filter(Boolean).join(' ')) ||
  project._id;

// Old ID / slug URLs -> current slug, in one hop for every language prefix.
const redirectsToSlug = (from, project) => {
  const slug = getProjectSlug(project);

  return [
    { source: `/construction/${from}`, destination: `/construction/${slug}` },
    {
      source: `/vi/construction/${from}`,
      destination: `/construction/${slug}`,
    },
    {
      source: `/en/construction/${from}`,
      destination: `/en/construction/${slug}`,
    },
    {
      source: `/en/en/construction/${from}`,
      destination: `/en/construction/${slug}`,
    },
  ].map((rule) => ({ ...rule, permanent: true }));
};

const projectIdRedirects = staticContent.projects.flatMap((project) =>
  redirectsToSlug(project._id, project)
);

// Old slug -> project id, for slugs renamed by typo fixes (Diamon, Vinhome).
const legacySlugs = {
  'bgr-diamon-residence-le-van-luong-ha-noi': '67fa23db6644672a6bf73ba8',
  'hoa-lan-vinhome-vinhome-ha-noi': '67f9ef7a6644672a6bf73b57',
  'chung-cu-vinhome-sai-gon': '67f9f3a96644672a6bf73b77',
};

const legacySlugRedirects = Object.entries(legacySlugs).flatMap(
  ([oldSlug, projectId]) =>
    redirectsToSlug(
      oldSlug,
      staticContent.projects.find((project) => project._id === projectId)
    )
);

// vi lives at the root, so /vi/x is a duplicate of /x; /en/en/x of /en/x.
// Config redirects run once on the incoming URL, before the rewrites below,
// so these cannot loop. They come after the exact ID rules above.
const duplicateLocaleRedirects = [
  { source: '/vi', destination: '/', permanent: true },
  { source: '/vi/:path*', destination: '/:path*', permanent: true },
  { source: '/en/en/:path*', destination: '/en/:path*', permanent: true },
  // The old Pages Router served the sitemap from here.
  { source: '/api/sitemap', destination: '/sitemap.xml', permanent: true },
];

// Project photos move to this CDN when set (same variable as resolveImageUrl).
// Images go through /_next/image, so only remotePatterns needs the host, not CSP.
const imageCdn = process.env.NEXT_PUBLIC_LINK_S3
  ? new URL(process.env.NEXT_PUBLIC_LINK_S3)
  : null;

/** @type {import('next').NextConfig} */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  // React 19 needs eval() in development only (debug call stacks).
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://va.vercel-scripts.com https://*.vercel-insights.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://aa-design.s3.ap-southeast-1.amazonaws.com https://*.googleusercontent.com https://*.gstatic.com https://maps.googleapis.com",
  "font-src 'self' data:",
  "connect-src 'self' https://vitals.vercel-insights.com https://*.vercel-insights.com https://aa-design.s3.ap-southeast-1.amazonaws.com",
  'frame-src https://www.google.com',
  'upgrade-insecure-requests',
].join('; ');

const nextConfig = {
  reactStrictMode: true,
  // Root layouts live under app/[locale], so the 404 page is app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  // Next 16 writes an AGENTS.md into the repo on `next dev` otherwise.
  agentRules: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'aa-design.s3.ap-southeast-1.amazonaws.com',
        pathname: '/**',
      },
      ...(imageCdn
        ? [
            {
              protocol: imageCdn.protocol.replace(':', ''),
              hostname: imageCdn.hostname,
              pathname: '/**',
            },
          ]
        : []),
    ],
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    dangerouslyAllowSVG: false,
    formats: ['image/webp'],
    // Next 16 only allows quality 75 unless listed; heroes use 80.
    qualities: [75, 80],
    // Vercel bills per image transformation. Photo file names carry a
    // timestamp, so a changed photo gets a new URL and a long TTL is safe.
    minimumCacheTTL: 2678400,
    localPatterns: [{ pathname: '/images/**' }],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // App Router has no i18n config: pages live under app/[locale]. vi URLs
  // have no prefix, so everything that is not /en/..., a file or a static
  // route (sitemap.xml, api/*) is served from /vi/... internally.
  // afterFiles: public/, _next/* and static routes are matched first.
  async rewrites() {
    return {
      afterFiles: [
        { source: '/', destination: '/vi' },
        {
          source: '/:first((?!(?:en|api|_next|_vercel)(?:/|$))[^/.]+)/:rest*',
          destination: '/vi/:first/:rest*',
        },
      ],
    };
  },
  async redirects() {
    return [
      ...projectIdRedirects,
      ...legacySlugRedirects,
      ...duplicateLocaleRedirects,
    ];
  },
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value:
              'camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=()',
          },
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
          {
            key: 'X-Permitted-Cross-Domain-Policies',
            value: 'none',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
