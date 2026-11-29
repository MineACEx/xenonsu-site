import { useMemo } from 'react';
import Particles, { ParticlesProvider, useParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import type { Engine, ISourceOptions } from '@tsparticles/engine';
import './DayDust.css';

/**
 * Floating dust for the light theme.
 *
 * The drawing is entirely tsparticles' engine — this file only supplies numbers.
 * That is deliberate: hand-built atmosphere produced two bad results in a row (a
 * sticker-shaped cloud, then a white rectangle), because organic motion is not
 * something to reimplement per page.
 *
 * The look is sunlit air rather than weather: ~140 particles between 0.4 and 2 px,
 * near-white, drifting upward at 0.15-0.5 speed with a slow wander, size and
 * opacity pulsing independently. Alpha is capped low so it reads as suspended
 * dust and never competes with the copy.
 */
const OPTIONS: ISourceOptions = {
  fullScreen: { enable: false },
  background: { color: 'transparent' },
  detectRetina: true,
  fpsLimit: 60,
  particles: {
    number: {
      value: 140,
      density: { enable: true, width: 1400, height: 900 },
    },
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
    events: {
      onHover: { enable: false },
      onClick: { enable: false },
      resize: { enable: true },
    },
  },
};

function DustCanvas() {
  const { loaded } = useParticlesProvider();
  if (!loaded) return null;

  return (
    <div className="daydust" aria-hidden="true">
      <Particles id="daydust" options={OPTIONS} className="daydust__canvas" />
    </div>
  );
}

export function DayDust() {
  const init = useMemo(() => async (engine: Engine) => {
    await loadSlim(engine);
  }, []);

  return (
    <ParticlesProvider init={init}>
      <DustCanvas />
    </ParticlesProvider>
  );
}
