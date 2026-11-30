import { useEffect, useMemo, useState } from 'react';
import { Particles, ParticlesProvider, useParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import type { Engine, ISourceOptions } from '@tsparticles/engine';
import './DayDust.css';

/**
 * Floating dust for the light theme.
 *
 * The drawing is entirely tsparticles' engine — this file supplies numbers. Hand-
 * built atmosphere produced two bad results in a row (a sticker-shaped cloud, then
 * a white rectangle), because organic motion is not worth reimplementing per page.
 */
const OPTIONS: ISourceOptions = {
  fullScreen: { enable: false },
  background: { color: 'transparent' },
  detectRetina: true,
  fpsLimit: 60,
  particles: {
    number: { value: 140, density: { enable: true, width: 1400, height: 900 } },
    color: { value: ['#ffffff', '#eaf6ff', '#ffffff'] },
    shape: { type: 'circle' },
    opacity: {
      value: { min: 0.12, max: 0.42 },
      animation: { enable: true, speed: 0.35, sync: false, startValue: 'random' },
    },
    size: {
      value: { min: 0.4, max: 2.1 },
      animation: { enable: true, speed: 1.4, sync: false, startValue: 'random' },
    },
    move: {
      enable: true,
      direction: 'top',
      speed: { min: 0.15, max: 0.5 },
      random: true,
      straight: false,
      outModes: { default: 'out' },
    },
  },
  interactivity: {
    events: { onHover: { enable: false }, onClick: { enable: false }, resize: { enable: true } },
  },
};

function Dust() {
  const { loaded } = useParticlesProvider();
  if (!loaded) return null;
  return <Particles id="daydust" options={OPTIONS} className="daydust__canvas" />;
}

/** Observes the theme attribute on <html>; the theme is not React state. */
function useIsDark(): boolean {
  const [dark, setDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark',
  );

  useEffect(() => {
    const read = () => setDark(document.documentElement.dataset.theme === 'dark');
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  return dark;
}

export function DayDust() {
  const isDark = useIsDark();
  const [booted, setBooted] = useState(false);
  const init = useMemo(() => async (engine: Engine) => {
    await loadSlim(engine);
  }, []);

  // Remember that the engine has been paid for once, so a light/dark round trip
  // does not re-download and re-initialise it.
  useEffect(() => {
    if (!isDark) setBooted(true);
  }, [isDark]);

  /**
   * Not rendered at all on the dark theme.
   *
   * `display: none` in CSS hides the canvas but leaves tsparticles' animation loop
   * running — a continuous rAF chain behind a scene that cannot be seen. Returning
   * null unmounts the container and stops the engine with it.
   */
  if (isDark || !booted) return null;

  return (
    <div className="daydust" aria-hidden="true">
      <ParticlesProvider init={init}>
        <Dust />
      </ParticlesProvider>
    </div>
  );
}
