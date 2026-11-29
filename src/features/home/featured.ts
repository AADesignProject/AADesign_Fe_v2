export type Slot = {
  id: string;
  shape: 'portrait' | 'wide';
  col: string; // desktop grid placement
  speed: number; // parallax travel in px: +/- decides direction and depth
  dropped?: boolean; // pushed down to stagger the row
};

// Asymmetric rows: tall and wide photos alternate, and each drifts at its own
// pace while scrolling so the rows seem to sit at different depths.
export const featuredRows: Slot[][] = [
  [
    {
      id: '67f9ef7a6644672a6bf73b57',
      shape: 'portrait',
      col: '1 / span 5',
      speed: 44,
    },
    {
      id: '67f9f50f6644672a6bf73b87',
      shape: 'wide',
      col: '7 / span 6',
      speed: -36,
      dropped: true,
    },
  ],
  [
    {
      id: '67fa23db6644672a6bf73ba8',
      shape: 'wide',
      col: '1 / span 7',
      speed: 40,
    },
    {
      id: '67f9ed566644672a6bf73b4a',
      shape: 'portrait',
      col: '9 / span 4',
      speed: -48,
      dropped: true,
    },
  ],
  [
    {
      id: '67f9f0e06644672a6bf73b63',
      shape: 'portrait',
      col: '2 / span 4',
      speed: 36,
    },
    {
      id: '67f9f04f6644672a6bf73b5f',
      shape: 'wide',
      col: '7 / span 6',
      speed: -44,
      dropped: true,
    },
  ],
];
