'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { loadGsap } from '@/lib/gsap';

type LenisInstance = { scrollTo: (target: number, options: object) => void };

/**
 * Site-wide motion, loaded after the page has rendered:
 * - Lenis smooth scroll on GSAP's ticker (one rAF loop with ScrollTrigger).
 *   Not created when the visitor prefers reduced motion; touch keeps native.
 * - Every `[data-reveal]` rises into place once as it scrolls into view.
 *   Content is visible in the HTML, so it stays readable without JS.
 */
const ClientEffects = () => {
  const pathname = usePathname();
  const lenisRef = useRef<LenisInstance | null>(null);

  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};

    Promise.all([loadGsap(), import('lenis')]).then(
      ([{ gsap, ScrollTrigger }, { default: Lenis }]) => {
        if (cancelled) return;

        const reducedMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        );
        let lenis: InstanceType<typeof Lenis> | null = null;
        const tick = (time: number) => lenis?.raf(time * 1000);

        const stop = () => {
          if (!lenis) return;
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
          lenis = null;
          lenisRef.current = null;
        };

        const sync = () => {
          stop();
          if (reducedMotion.matches) return;
          lenis = new Lenis({ allowNestedScroll: true });
          lenis.on('scroll', ScrollTrigger.update);
          gsap.ticker.add(tick);
          gsap.ticker.lagSmoothing(0);
          lenisRef.current = lenis;
        };

        sync();
        reducedMotion.addEventListener('change', sync);
        cleanup = () => {
          reducedMotion.removeEventListener('change', sync);
          stop();
        };
      }
    );

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let revert = () => {};

    // Next has already scrolled to the top (or #hash) by now. Lenis ignores
    // native scrolls while gliding, so without this it drags the new page
    // back down.
    lenisRef.current?.scrollTo(window.scrollY, {
      immediate: true,
      force: true,
    });

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const mm = gsap.matchMedia();
      revert = () => mm.revert();

      mm.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          mobile: '(max-width: 767px)',
        },
        (context) => {
          const { motion, mobile } = context.conditions as {
            motion: boolean;
            mobile: boolean;
          };
          if (!motion) return;

          document
            .querySelectorAll<HTMLElement>('[data-reveal]')
            .forEach((node) => {
              // List items are staggered by position so a list reads in order.
              const index = Array.from(
                node.parentElement?.children ?? []
              ).indexOf(node);
              gsap.from(node, {
                y: mobile ? 20 : 36,
                opacity: 0,
                duration: 0.9,
                delay: node.tagName === 'LI' ? Math.min(index, 5) * 0.08 : 0,
                ease: 'power3.out',
                scrollTrigger: { trigger: node, start: 'top 90%', once: true },
              });
            });
        }
      );
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      revert();
    };
  }, [pathname]);

  return null;
};

export default ClientEffects;
