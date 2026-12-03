// Safe to import from client components (no dictionaries here).
export const locales = ['vi', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'vi';

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

// vi lives at the root, en under /en (same URLs as the old Pages Router site).
export const localePath = (locale: Locale, path: string) =>
  locale === 'en' ? `/en${path === '/' ? '' : path}` : path;

// During prerender usePathname() is "/vi/x" (the rewrite target), in the
// browser "/x": stripping both gives the same value, so hydration agrees.
export const stripLocale = (path: string) =>
  path.replace(/^\/(vi|en)(?=\/|$)/, '') || '/';

export const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(vars[key] ?? ''));
