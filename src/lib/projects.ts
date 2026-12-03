import projectContent from '@/content/project-content.json';
import staticContent from '@/content/static-content.json';

import type { Locale } from './i18n';

export type ProjectType = 'interior' | 'architecture' | 'all';

type RawProject = {
  _id: string;
  name: string;
  type: string;
  address: string;
  images: string[];
  thumbnail: string;
  thumbnailMain?: string;
  typical?: boolean;
};

type LocaleContent = {
  description?: string;
  style?: string;
  materials?: string;
  highlights?: string[];
};

// Per-project facts written by the studio, keyed by project `_id`. Empty or
// missing fields are not shown. `updatedAt` feeds the sitemap <lastmod>.
type ProjectContent = {
  updatedAt?: string;
  area?: number;
  year?: number;
  vi?: LocaleContent;
  en?: LocaleContent;
};

export type Project = {
  id: string;
  slug: string;
  type: ProjectType;
  name: string;
  address: string;
  city: string;
  /** Landscape photo: heroes and cards. */
  thumbnail: string;
  /** Often portrait: tall cards. */
  cover: string;
  /** Every photo once, cover first. */
  images: string[];
  typical: boolean;
  updatedAt?: string;
  area?: number;
  year?: number;
} & LocaleContent;

const englishNames: Record<string, { name: string; address: string }> = {
  '67f898307d268cfebb8c0af4': {
    address: 'Au Co, Hanoi',
    name: 'Au Co Villa',
  },
  '67f9ed566644672a6bf73b4a': {
    address: 'Ha Dong, Hanoi',
    name: 'Van Phu Villa',
  },
  '67f90c4ff603a839446d4911': {
    address: 'Ba Vi, Hanoi',
    name: 'Amour Resort Ba Vi',
  },
  '67f9ef7a6644672a6bf73b57': {
    address: 'Vinhomes, Hanoi',
    name: 'Hoa Lan Vinhomes',
  },
  '67f9f04f6644672a6bf73b5f': {
    address: 'Khai Minh Duc, Bac Ninh',
    name: 'Bac Ninh Kindergarten',
  },
  '67f9f0e06644672a6bf73b63': {
    address: 'Tay Ho, Hanoi',
    name: 'Lac Hong Office',
  },
  '67f9f24d6644672a6bf73b6b': {
    address: 'Kim Do, Bac Ninh',
    name: 'Kim Do Model Villa 06',
  },
  '67f9f2a56644672a6bf73b6f': {
    address: 'District 5, Ho Chi Minh City',
    name: 'District 5 Villa',
  },
  '67f9f3a96644672a6bf73b77': {
    address: 'Ho Chi Minh City',
    name: 'Vinhomes Apartment',
  },
  '67f9f4086644672a6bf73b7b': {
    address: 'Nghia Lo, Yen Bai',
    name: 'Nghia Lo Villa',
  },
  '67f9f4386644672a6bf73b7f': {
    address: 'Long Bien, Hanoi',
    name: 'Khai Son Hill',
  },
  '67f9f4a46644672a6bf73b83': {
    address: 'Hiep Hoa, Bac Giang',
    name: 'Hiep Hoa Urban Area',
  },
  '67f9f50f6644672a6bf73b87': {
    address: 'Tam Dao, Vinh Phuc',
    name: 'Venus Resort',
  },
  '67f9f5526644672a6bf73b8b': {
    address: 'Hang Chao, Hanoi',
    name: 'House No. 9',
  },
  '67fa23066644672a6bf73ba0': {
    address: 'Kim Do, Bac Ninh',
    name: 'Kim Do Villa',
  },
  '67fa237d6644672a6bf73ba4': {
    address: 'Tam Dao, Vinh Phuc',
    name: 'Vinh Phuc Villa',
  },
  '67fa23db6644672a6bf73ba8': {
    address: 'Le Van Luong, Hanoi',
    name: 'BGR Diamond Residence',
  },
  '67fa23fd6644672a6bf73bac': {
    address: 'Hang Trong, Hanoi',
    name: 'Worship Room',
  },
  '67fa24db6644672a6bf73bb0': {
    address: 'Nguyen Du, Quy Nhon',
    name: 'No. 6 Nguyen Du',
  },
  '67fa25306644672a6bf73bb4': {
    address: 'Vung Tau',
    name: 'Lavida Residences Villa',
  },
  '67fa25856644672a6bf73bb8': {
    address: 'Ba Vi, Hanoi',
    name: 'Traditional House Project',
  },
  '67fa25f76644672a6bf73bbc': {
    address: 'Quy Nhon',
    name: 'Dai Phu Gia',
  },
};

const toSlugSegment = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Same rule as next.config.mjs (redirects from old ID URLs): keep in sync.
export const getProjectSlug = (project: {
  _id: string;
  name: string;
  address?: string;
}) =>
  toSlugSegment([project.name, project.address].filter(Boolean).join(' ')) ||
  project._id;

// "Âu Cơ, Hà Nội" -> "Hà Nội"
const cityOf = (address: string) => address.split(',').pop()?.trim() || address;

const raw = staticContent.projects as RawProject[];
const content = projectContent as Record<string, ProjectContent>;

const localize = (project: RawProject, locale: Locale): Project => {
  const names = locale === 'en' ? englishNames[project._id] : undefined;
  const address = names?.address ?? project.address;
  const { vi, en, ...facts } = content[project._id] ?? {};

  return {
    id: project._id,
    slug: getProjectSlug(project),
    type: project.type as ProjectType,
    name: names?.name ?? project.name,
    address,
    city: cityOf(address),
    thumbnail: project.thumbnail,
    cover: project.thumbnailMain ?? project.thumbnail,
    images: [
      ...new Set([project.thumbnail, project.thumbnailMain, ...project.images]),
    ].filter((image): image is string => Boolean(image)),
    typical: Boolean(project.typical),
    ...facts,
    ...(locale === 'en' ? en : vi),
  };
};

// Featured (`typical`) projects first, otherwise the studio's own order.
const ordered = [...raw].sort(
  (a, b) => Number(Boolean(b.typical)) - Number(Boolean(a.typical))
);

export const getProjects = (locale: Locale) =>
  ordered.map((project) => localize(project, locale));

export const getProject = (locale: Locale, slug: string) =>
  getProjects(locale).find((project) => project.slug === slug);

export const projectSlugs = () => ordered.map(getProjectSlug);
