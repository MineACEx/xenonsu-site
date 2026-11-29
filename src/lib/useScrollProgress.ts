import { useEffect, useRef } from 'react';

/**
 * Progress of one element through the viewport, written to a ref rather than to
 * state.
 *
 * A scroll handler that calls setState re-renders React on every frame, which on
 * a mid-range phone is the difference between 60 fps and 30. Consumers read
 * `ref.current` from a motion value or an rAF loop instead.
 */
export function useScrollProgress<T extends HTMLElement>(): {
  ref: React.RefObject<T | null>;
  progress: React.RefObject<number>;
} {
  const ref = useRef<T | null>(null);
  const progress = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      // Elements shorter than the viewport still need a monotonic 0..1 range,
      // so they map from "top edge at bottom of screen" to "bottom edge at top".
      const span = total > 0 ? total : rect.height + window.innerHeight;
      const passed = total > 0 ? -rect.top : window.innerHeight - rect.top;
      progress.current = Math.min(1, Math.max(0, passed / span));
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return { ref, progress };
}
