'use client';

import { useRef } from 'react';

import SectionHead from '@/components/ui/SectionHead';
import type { Dictionary } from '@/lib/dictionary';
import { useScrollAnimation } from '@/lib/gsap';

import ProcessDrawingSvg from './drawing';
import styles from './ProcessDrawing.module.scss';

const pad = (value: number) => String(value).padStart(2, '0');

// The 5-step process on home and /services: each step, as it scrolls past,
// draws its layer of a floor plan. Contact keeps the plain ProcessSteps list.
const ProcessDrawing = ({ text }: { text: Dictionary['process'] }) => {
  const ref = useRef<HTMLElement>(null);

  useScrollAnimation(ref, ({ gsap, ScrollTrigger }) => {
    const section = ref.current;
    if (!section) return;
    // Steps are dimmed only while animating; static visitors see them all.
    section.dataset.motion = '';
    // The zoning sketch starts bold, then recedes once the walls go up.
    const sketch = section.querySelectorAll('[data-sketch]');
    gsap.set(sketch, { opacity: 1 });

    section.querySelectorAll<HTMLElement>('[data-step]').forEach((step) => {
      const layer = section.querySelector(
        `[data-layer="${step.dataset.step}"]`
      );
      if (!layer) return;

      // stroke-dashoffset is paint-only on a few short SVG paths: the one
      // exception to the transform/opacity rule.
      const strokes = Array.from(
        layer.querySelectorAll<SVGGeometryElement>(
          'path:not([data-fade]), rect:not([data-fade]), circle:not([data-fade])'
        )
      );
      strokes.forEach((el) => {
        const length = Math.ceil(el.getTotalLength()) + 1;
        gsap.set(el, { strokeDasharray: length, strokeDashoffset: length });
      });
      const fades = layer.querySelectorAll('[data-fade]');
      gsap.set(fades, { opacity: 0 });

      const range = { trigger: step, start: 'top 75%', end: 'bottom 55%' };
      const timeline = gsap.timeline({
        scrollTrigger: { ...range, scrub: true },
      });
      if (step.dataset.step === '2') timeline.to(sketch, { opacity: 0.25 }, 0);
      timeline
        .to(strokes, { strokeDashoffset: 0, ease: 'none', stagger: 0.05 }, 0)
        .to(fades, { opacity: 1, ease: 'none' }, 0.5);

      ScrollTrigger.create({
        trigger: step,
        start: 'top 60%',
        end: 'bottom 60%',
        toggleClass: { targets: step, className: styles.active },
      });
    });

    return () => {
      delete section.dataset.motion;
    };
  });

  return (
    <section ref={ref} className={styles.process}>
      <div className={styles.inner}>
        <SectionHead eyebrow={text.eyebrow} title={text.title} tone="dark" />
        <div className={styles.layout}>
          <figure className={styles.figure}>
            <ProcessDrawingSvg />
            <figcaption>{text.illustration}</figcaption>
          </figure>
          <ol className={styles.steps}>
            {text.items.map((step, index) => (
              <li key={step.title} className={styles.step} data-step={index}>
                <span className={styles.number} aria-hidden="true">
                  {pad(index + 1)}
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default ProcessDrawing;
