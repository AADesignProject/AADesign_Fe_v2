// A small canvas fireworks engine. One fixed, click-through canvas over the
// page; the animation loop only runs while something is in the air.
//
// Weak devices: phones and low-core / low-memory devices start at half the
// sparks and a lower canvas resolution, the budget halves again whenever
// frames run slow, and motion is time-based so a slow device shows the same
// show with fewer frames, not a slow-motion one.

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  rocket?: boolean;
};

// Saturated warm colours: visible on the dark hero and on the cream pages.
const palette = [
  '#ff3b30',
  '#ffb703',
  '#ff6fae',
  '#ffd60a',
  '#fb8500',
  '#e63946',
];
const gravity = 0.12; // px per frame² at 60fps
const frameMs = 1000 / 60;
const fullBudget = 900; // sparks alive at once at full quality

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let sparks: Spark[] = [];
let frame = 0;
let last = 0;
let slowFrames = 0;
let quality = 1;

const pick = () => palette[Math.floor(Math.random() * palette.length)];

// Phones, and devices with few cores or little memory.
export const isLowEnd = () => {
  const { hardwareConcurrency = 8, deviceMemory = 8 } =
    navigator as Navigator & { deviceMemory?: number };
  return innerWidth < 768 || hardwareConcurrency <= 4 || deviceMemory <= 4;
};

const resize = () => {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, quality < 1 ? 1.5 : 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
};

const ensureCanvas = () => {
  if (canvas) return;
  quality = isLowEnd() ? 0.5 : 1;
  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  // Over the page and the petals, under the header (2600).
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2450';
  document.body.append(canvas);
  ctx = canvas.getContext('2d');
  resize();
  addEventListener('resize', resize);
};

const hasRoom = () => sparks.length < fullBudget * quality;

const burst = (x: number, y: number, born: Spark[]) => {
  const [main, second] = [pick(), pick()];
  const count = Math.round((110 + Math.random() * 40) * quality);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
    const speed = 2.5 + Math.random() * 5;
    born.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      max: 60 + Math.random() * 45,
      color: i % 3 ? main : second,
    });
  }
};

const tick = (now: number) => {
  if (!ctx) return;
  // Frames elapsed since the last tick (1 at 60fps), capped after a stall.
  const step = last ? Math.min((now - last) / frameMs, 3) : 1;
  last = now;

  // Under ~30fps for a dozen frames: halve the budget (down to a quarter).
  slowFrames = step > 2 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
  if (slowFrames > 12 && quality > 0.25) {
    quality /= 2;
    slowFrames = 0;
    resize();
  }

  ctx.clearRect(0, 0, innerWidth, innerHeight);
  const born: Spark[] = [];
  // Line segments grouped by colour and fade level (1-4), so a frame is a
  // few dozen strokes instead of one per spark.
  const batches = new Map<string, number[]>();
  const drag = Math.pow(0.97, step);

  sparks = sparks.filter((s) => {
    const [px, py] = [s.x, s.y];
    if (s.rocket) {
      s.vy += gravity * step;
      if (quality === 1 || Math.random() < quality) {
        // Embers trailing the rocket.
        born.push({
          ...s,
          rocket: false,
          vx: s.vx * 0.2 + (Math.random() - 0.5),
          vy: 0.5,
          life: 0,
          max: 18,
          color: '#ffd27a',
        });
      }
      if (s.vy >= -0.6) {
        burst(s.x, s.y, born);
        return false;
      }
    } else {
      s.vx *= drag;
      s.vy = s.vy * drag + 0.05 * step;
      s.life += step;
      if (s.life > s.max) return false;
    }
    s.x += s.vx * step;
    s.y += s.vy * step;

    // Fading, with a little glitter flicker.
    const fade = s.rocket ? 1 : 1 - s.life / s.max;
    const level = Math.random() < 0.12 ? 1 : Math.max(1, Math.ceil(fade * 4));
    const key = `${s.color}|${level}`;
    const batch = batches.get(key) ?? batches.set(key, []).get(key)!;
    batch.push(px - s.vx * 2, py - s.vy * 2, s.x, s.y);
    return true;
  });

  ctx.lineWidth = quality < 1 ? 1.8 : 2.2;
  batches.forEach((points, key) => {
    const [color, level] = key.split('|');
    ctx!.globalAlpha = Number(level) / 4;
    ctx!.strokeStyle = color;
    ctx!.beginPath();
    for (let i = 0; i < points.length; i += 4) {
      ctx!.moveTo(points[i], points[i + 1]);
      ctx!.lineTo(points[i + 2], points[i + 3]);
    }
    ctx!.stroke();
  });

  sparks.push(...born);
  if (sparks.length) {
    frame = requestAnimationFrame(tick);
  } else {
    frame = 0;
    last = 0;
  }
};

export const prefersReducedMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fires one rocket from (x, y) in viewport pixels; it bursts in the upper
// part of the screen. Skipped while the sky is already full.
export const launch = (x: number, y: number) => {
  if (prefersReducedMotion()) return;
  ensureCanvas();
  if (!hasRoom()) return;
  const peak = innerHeight * (0.12 + Math.random() * 0.3);
  sparks.push({
    x,
    y,
    vx: (Math.random() - 0.5) * (innerWidth < 768 ? 2.5 : 5), // fan out
    // v² = 2gh: just enough speed to stop rising at the peak.
    vy: -Math.sqrt(2 * gravity * Math.max(y - peak, 80)),
    life: 0,
    max: Infinity,
    color: '#fff1c1',
    rocket: true,
  });
  frame ||= requestAnimationFrame(tick);
};
