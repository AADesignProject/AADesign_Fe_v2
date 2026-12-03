import vi from '@/content/locales/vi.json';
import enJson from '@/content/locales/en.json';

import type { Locale } from './i18n';

export type Dictionary = typeof vi;

// Typed against vi, so a key missing from en fails the type check.
const en: Dictionary = enJson;

// Server only: client components receive the slice they need as props, so
// the browser never downloads both languages.
export const getDictionary = (locale: Locale): Dictionary =>
  locale === 'en' ? en : vi;
