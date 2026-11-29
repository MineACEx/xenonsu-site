import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { ThemeProvider } from './lib/theme';
import { bootstrapLang } from './lib/useLang';
import './styles/global.css';
import './styles/pages.css';
import './components/BootSkeleton.css';

// Runs before React mounts: a stored preference must win over the media query
// before the first paint, or the page flashes light on a dark system.
(() => {
  try {
    const stored = localStorage.getItem('xenonsu.theme');
    const dark =
      stored === 'dark' ||
      ((!stored || stored === 'auto') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch {
    document.documentElement.dataset.theme = 'light';
  }
})();

bootstrapLang();

const boot = document.getElementById('boot');
const dismissBoot = () => {
  if (!boot) return;
  boot.dataset.done = 'true';
  // Removed from the tree once the fade finishes so it can never intercept a
  // pointer event or appear in the accessibility tree.
  window.setTimeout(() => boot.remove(), 460);
};

const root = document.getElementById('root');
if (!root) throw new Error('missing #root');

createRoot(root).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ThemeProvider>
        <App onReady={dismissBoot} />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
