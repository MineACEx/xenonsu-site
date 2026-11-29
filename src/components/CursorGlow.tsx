import { useEffect, useRef } from 'react';

/**
 * A soft light that follows the pointer on desktop.
 *
 * This is the one interactive element on the page, so it has to be free. The
 * position is written as two CSS custom properties from a single rAF callback
 * that is only scheduled while a frame is actually pending — no React state, no
 * re-render, no layout read. The layer itself is a fixed-size gradient moved
 * with translate3d, so the browser composites it without repainting.
 *
 * Skipped entirely on touch devices and under prefers-reduced-motion: on a phone
 * there is no pointer, and a light that trails a finger across the background
 * while scrolling looks like a bug.
 */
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

    const tick = () => {
      // Critically damped follow: the light lags the cursor just enough to read
      // as a light source rather than a cursor decoration, but never trails far
      // enough to feel disconnected.
      x += (targetX - x) * 0.09;
      y += (targetY - y) * 0.09;
      el.style.setProperty('--cursor-x', `${x.toFixed(1)}px`);
      el.style.setProperty('--cursor-y', `${y.toFixed(1)}px`);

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

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <div className="stage__cursor" ref={ref} />;
}
