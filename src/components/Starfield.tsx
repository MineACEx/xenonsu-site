import { useEffect, useMemo, useState } from 'react';
import { Particles, ParticlesProvider, useParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import type { Engine, ISourceOptions } from '@tsparticles/engine';
import './Starfield.css';

/**
 * Stars, confined to the black sky above the rising tide.
 *
 * The drawing is tsparticles'. Only the numbers are set here — small, dim,
 * slow-drifting points with independent twinkle, which is what "night sky" needs
 * and what a hand-rolled canvas loop would take a day to get wrong.
 *
 * Confinement is the interesting part. The tide rises from the bottom and covers
 * more of the viewport as you scroll, so the sky is not a fixed rectangle: it
 * shrinks upward. The container is therefore anchored to the top and its height
 * is `100% - tideHeight`, which means a star near the bottom of the sky is hidden
 * the moment the colour reaches it, and when the reader scrolls the whole field
 * travels up and out exactly as much as the page does.
 */
const OPTIONS: ISourceOptions = {
  fullScreen: { enable: false },
  background: { color: 'transparent' },
  detectRetina: true,
  fpsLimit: 45,
  particles: {
    number: { value: 160, density: { enable: true, width: 1600, height: 900 } },
    color: { value: ['#ffffff', '#dbe6ff', '#ffffff', '#ffe9cf'] },
    shape: { type: 'circle' },
    opacity: {
      value: { min: 0.18, max: 0.85 },
      animation: {
        enable: true,
        speed: 0.22,
        sync: false,
        startValue: 'random',
        // Twinkle eases in and out rather than pulsing linearly, which is what
        // makes a field of dots read as stars instead of LEDs.
        count: 0,
        decay: 0,
        destroy: 'none',
      },
    },
    size: {
      value: { min: 0.5, max: 1.9 },
      animation: { enable: true, speed: 0.6, sync: false, startValue: 'random' },
    },
    move: {
      enable: true,
      direction: 'none',
      speed: 0.06,
      random: true,
      straight: false,
      outModes: { default: 'out' },
    },
  },
  interactivity: {
    events: { onHover: { enable: false }, onClick: { enable: false }, resize: { enable: true } },
  },
};

function Sky() {
  const { loaded } = useParticlesProvider();
  if (!loaded) return null;
  return <Particles id="starfield" options={OPTIONS} className="starfield__canvas" />;
}

export function Starfield({ visible }: { visible: boolean }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setReady(true);
  }, [visible]);

  const init = useMemo(() => async (engine: Engine) => {
    await loadSlim(engine);
  }, []);

  // Kept mounted once started: tearing the engine down and rebuilding it on every
  // theme toggle would restart the twinkle phase from scratch.
  if (!ready) return null;

  return (
    <div className="starfield" data-on={visible ? 'true' : 'false'} aria-hidden="true">
      <ParticlesProvider init={init}>
        <Sky />
      </ParticlesProvider>
    </div>
  );
}
