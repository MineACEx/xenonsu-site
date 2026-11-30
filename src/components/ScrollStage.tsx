import {
  useScroll,
  useSpring,
  useTransform,
  motion,
  useReducedMotion,
  useMotionValueEvent,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Lightning, { type LightningHandle } from 'lightning-overlay';
import { CursorGlow } from './CursorGlow';
import { Starfield } from './Starfield';
import './ScrollStage.css';
import './PointerFocus.css';

/**
 * One bolt per descent.
 *
 * The storm is a punctuation mark, not a light show: a single strike fires once
 * you have committed to scrolling down, and then nothing until you return to the
 * top. Returning to the top re-arms it, so a second full descent produces a
 * second strike — and only one.
 */
const STRIKE_AT = 0.18;

export function ScrollStage() {
  const reduced = useReducedMotion();
  const { pathname } = useLocation();

  /**
   * Is this the home page?
   *
   * /zh, /zh/ and / are home; /zh/docs/... and /zh/download are not. The path is
   * split rather than pattern-matched so the check cannot be fooled by a language
   * code that happens to look like a route.
   */
  const segments = pathname.split('/').filter(Boolean);
  const isHome = segments.length <= 1;
  const { scrollYProgress } = useScroll();

  const [isDark, setIsDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark',
  );

  // The theme lives on <html>, not in React state, so the stage observes it.
  // The observer is on the document rather than on scroll: scroll events stop
  // once the reader reaches the bottom, and a toggle after that would never be
  // noticed.
  useEffect(() => {
    const read = () => setIsDark(document.documentElement.dataset.theme === 'dark');
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  const p = useSpring(scrollYProgress, {
    stiffness: reduced ? 1000 : 260,
    damping: 40,
    mass: 0.6,
    restDelta: 0.001,
  });

  const rise = useTransform(p, [0, 1], ['26%', '96%']);

  /**
   * The sky is the complement of the tide.
   *
   * Both are driven from the same progress value, so they can never disagree: at
   * any scroll position the stars stop exactly where the colour starts. Computing
   * one from the other (rather than two independent transforms) is what guarantees
   * that instead of leaving a band of sky showing above the water at some positions.
   */
  const skyHeight = useTransform(p, [0, 1], ['74%', '4%']);

  /**
   * The star field drifts up more slowly than the sky clips.
   *
   * Without this the field would sit still while its window shrank, and every star
   * would vanish at its own position as the boundary passed — a wipe, not a push.
   * Moving the whole field up means the stars at the bottom leave first, and the
   * ones near the top are still in view when the sky has almost closed.
   */
  const starShift = useTransform(p, [0, 1], ['0px', '-42vh']);
  const washAY = useTransform(p, [0, 1], [0, -180]);
  const washAO = useTransform(p, [0, 0.5, 1], [0.55, 0.38, 0.22]);
  const washBY = useTransform(p, [0, 1], [0, 220]);
  const washBO = useTransform(p, [0, 0.5, 1], [0.4, 0.26, 0.14]);

  const bolt = useRef<LightningHandle>(null);

  // Triggered, not scheduled. An earlier version handed the engine a
  // scroll-derived visibility and let it run its own timer, which fires once on
  // mount and then never again — the bolt count became a function of how long the
  // page had been open instead of how far you had gone.
  // One-shot latch.
  //
  // `fired` stays true for the rest of the descent, so no amount of back-and-forth
  // in the middle of the page produces a second bolt. It clears only when progress
  // returns to the top, which is the shape of "a new descent" rather than "a new
  // scroll event".
  const fired = useRef(false);
  const prev = useRef(0);

  useMotionValueEvent(p, 'change', v => {
    const down = v > prev.current;
    prev.current = v;

    if (v < 0.04) {
      fired.current = false;
      return;
    }

    if (!fired.current && down && v >= STRIKE_AT) {
      fired.current = true;
      bolt.current?.strike();
    }
  });

  return (
    <div className="stage" aria-hidden="true">
      <div className="stage__base" />
      <motion.div className="stage__rise" style={{ height: rise }} />

      {/* Stars live in the space above the tide. The wrapper's height is the exact
          complement of the tide's, so a star is clipped the instant the colour
          reaches it, and the whole field travels up with the page as you scroll. */}
      {/* The clip is the tide's complement; the field inside keeps its size and
          slides up, so stars leave the sky by being carried out of it. */}
      <motion.div className="stage__sky" style={{ height: skyHeight }}>
        <motion.div style={{ y: starShift }}>
          <Starfield visible={isDark} />
        </motion.div>
      </motion.div>

      {/* The drifting washes are light-on-dark by construction, so they are
          light-theme only: on the almost-black field they read as a grey bloom
          sitting behind the headline. */}
      {!isDark && (
        <>
          <motion.div className="stage__wash stage__wash--top" style={{ y: washAY, opacity: washAO }} />
          <motion.div className="stage__wash stage__wash--bottom" style={{ y: washBY, opacity: washBO }} />
        </>
      )}

      {isDark && !reduced && isHome && (
        <Lightning
          ref={bolt}
          visibility={1}
          palette="ember"
          intensity={0.9}
          glow={0.75}
          flash={0.55}
          thickness={1}
          branching={0.75}
          interval={[3400, 8000]}
          paused
          muted
          boltZIndex={2}
          glowZIndex={1}
          style={{ position: 'absolute', inset: 0 }}
        />
      )}

      <CursorGlow />
      <div className="stage__grain" />
    </div>
  );
}
