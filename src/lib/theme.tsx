import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type ThemeMode = 'auto' | 'light' | 'dark';
type Resolved = 'light' | 'dark';

const KEY = 'xenonsu.theme';

interface ThemeCtx {
  mode: ThemeMode;
  resolved: Resolved;
  setMode: (m: ThemeMode) => void;
}

const Ctx = createContext<ThemeCtx | null>(null);

function systemPref(): Resolved {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStored(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'light' || v === 'dark' || v === 'auto') return v;
  } catch {
    /* storage can be blocked; falling through to auto is correct */
  }
  return 'auto';
}

/**
 * A momentary full-screen blur that covers the instant the palette swaps.
 *
 * Every surface on the page — the stage gradient, the cards' backdrop-filter, the
 * star field — repaints in the same frame when `data-theme` flips, and the change
 * reads as a hard cut. A brief frosted veil over the whole viewport hides that one
 * frame and turns the cut into a transition.
 *
 * It is deliberately short: long enough to cover the repaint, short enough that a
 * reader pressing the button twice does not wait on it. The veil is inserted once
 * and reused, so the cost is one element, not one per toggle.
 */
const VEIL_MS = 420;

function flashThemeVeil() {
  if (typeof document === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let veil = document.getElementById('theme-veil');
  if (!veil) {
    veil = document.createElement('div');
    veil.id = 'theme-veil';
    veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);
  }

  // Restart the animation even if a previous one is still running: without the
  // reflow the class change is coalesced and a rapid second toggle shows nothing.
  veil.classList.remove('is-on');
  void veil.offsetWidth;
  veil.classList.add('is-on');

  window.setTimeout(() => veil?.classList.remove('is-on'), VEIL_MS);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readStored);
  const [sys, setSys] = useState<Resolved>(systemPref);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => setSys(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const resolved: Resolved = mode === 'auto' ? sys : mode;

  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  }, [resolved]);

  const setMode = (m: ThemeMode) => {
    const next: Resolved = m === 'auto' ? systemPref() : m;
    // Only veil an actual palette change; auto -> auto with the same resolved
    // value would flash the screen for nothing.
    if (next !== resolved) flashThemeVeil();
    setModeState(m);
    try {
      localStorage.setItem(KEY, m);
    } catch {
      /* no-op */
    }
  };

  const value = useMemo(() => ({ mode, resolved, setMode }), [mode, resolved]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTheme outside ThemeProvider');
  return v;
}
