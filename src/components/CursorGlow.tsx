import { useEffect, useRef } from 'react';

/**
 * A soft light that follows the pointer on desktop.
 *
 * The stage layer is a fixed-size gradient translated with the pointer. That alone
 * is not enough: the phone mock and the eyebrow chip are opaque surfaces sitting
 * above the stage, so the light behind them is simply hidden. The fix is not a
 * z-index change — a surface that renders above the page should keep doing so —
 * but to re-emit the same light on those surfaces, which requires their own local
 * coordinates.
 *
 * Each lit element is found by selector once, and its offset within itself is
 * written as --lit-x / --lit-y on the element. The offsets are re-measured on
 * scroll and resize, never per frame: getBoundingClientRect on every pointer move
 * would turn a compositor-only effect into a layout-thrashing one.
 */
const LIT = ['.hero__eyebrow', '.phone'] as const;

export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduce.matches) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let targetX = x;
    let targetY = y;
    let raf = 0;
    let alive = true;

    /** Cached viewport boxes for the lit surfaces, refreshed on scroll/resize. */
    let boxes: Array<{ el: HTMLElement; left: number; top: number }> = [];

    const measure = () => {
      boxes = [];
      for (const sel of LIT) {
        for (const node of document.querySelectorAll<HTMLElement>(sel)) {
          const r = node.getBoundingClientRect();
          // Elements far off screen are not worth writing properties to.
          if (r.bottom < -200 || r.top > window.innerHeight + 200) continue;
          boxes.push({ el: node, left: r.left, top: r.top });
        }
      }
    };

    const paint = () => {
      for (const b of boxes) {
        b.el.style.setProperty('--lit-x', `${(x - b.left).toFixed(1)}px`);
        b.el.style.setProperty('--lit-y', `${(y - b.top).toFixed(1)}px`);
      }
    };

    const tick = () => {
      // Critically damped follow: the light lags the cursor just enough to read as
      // a light source rather than a cursor decoration, but never trails far enough
      // to feel disconnected.
      x += (targetX - x) * 0.09;
      y += (targetY - y) * 0.09;
      el.style.setProperty('--cursor-x', `${x.toFixed(1)}px`);
      el.style.setProperty('--cursor-y', `${y.toFixed(1)}px`);
      paint();

      if (Math.abs(targetX - x) > 0.4 || Math.abs(targetY - y) > 0.4) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      document.documentElement.style.setProperty('--cursor-on', '1');
      if (!raf && alive) raf = requestAnimationFrame(tick);
    };

    const onLeave = () => document.documentElement.style.setProperty('--cursor-on', '0');

    // A single passive scroll handler that only re-measures, coalesced to one per
    // frame, keeps the cached boxes honest without reading layout during the tick.
    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        measure();
        paint();
      });
    };

    measure();
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return <div className="stage__cursor" ref={ref} />;
}
