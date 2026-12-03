'use client';

import dynamic from 'next/dynamic';
import { type ComponentType, useSyncExternalStore } from 'react';

import type { Dictionary } from '@/lib/dictionary';

import type { SeasonId } from './seasons';

type Slot = 'page' | 'header' | 'hero' | 'cta' | 'footer';
type SeasonCopy = Dictionary['seasons'];

// Decorations per season and place. Loaded on demand, so off-season pages
// download none of them.
const decorations: Record<SeasonId, Partial<Record<Slot, ComponentType>>> = {
  tet: {
    page: dynamic(() => import('./tet/TetPage')),
    header: dynamic(() => import('./tet/TetHeader')),
    hero: dynamic(() =>
      import('./tet/Launcher').then((module) => module.HeroLauncher)
    ),
    cta: dynamic(() => import('./tet/PeachBranch')),
    footer: dynamic(() => import('./tet/TetFooter')),
  },
};

const subscribe = () => () => {};
const readSeason = () =>
  (document.documentElement.dataset.season as SeasonId | undefined) ?? null;

// The <head> script has already set data-season; the server and hydration
// render the normal page.
export const useSeason = () =>
  useSyncExternalStore(subscribe, readSeason, () => null);

export const SeasonDecor = ({ slot }: { slot: Slot }) => {
  const season = useSeason();
  const Decoration = season ? decorations[season][slot] : undefined;
  return Decoration ? <Decoration /> : null;
};

// Seasonal copy for one field, or the normal copy off-season.
export const SeasonText = ({
  normal,
  copy,
  field,
}: {
  normal: string;
  copy: SeasonCopy;
  field: keyof SeasonCopy[SeasonId];
}) => {
  const season = useSeason();
  return season ? copy[season][field] : normal;
};

export const SeasonGreeting = ({
  copy,
  className,
}: {
  copy: SeasonCopy;
  className?: string;
}) => {
  const season = useSeason();
  return season ? <p className={className}>{copy[season].greeting}</p> : null;
};
