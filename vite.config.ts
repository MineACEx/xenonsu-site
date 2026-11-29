import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Base path.
 *
 * The site has two homes: '/' once xenonsu.cn resolves, and '/xenonsu-site/' on
 * the github.io fallback. An absolute base breaks the second — every asset
 * request goes to the origin root, index.html loads and the page is blank. A
 * relative './' breaks client routing, because the router cannot tell which
 * prefix to strip. So the base is supplied per deployment, and the router reads
 * it back through import.meta.env.BASE_URL.
 */
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  css: {
    // Vite 8 minifies CSS with Lightning CSS, which treats
    // `backdrop-filter` / `-webkit-backdrop-filter` as the same declaration and
    // keeps only the last one written. Writing the preface first keeps the
    // standard property in the output, which is the one Chrome actually uses.
    devSourcemap: false,
  },
  plugins: [react()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // Vite 8 accepts only the function form here; the object form was
        // removed with the Rolldown migration.
        manualChunks(id: string) {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
          if (id.includes('node_modules/markdown-it') || id.includes('node_modules/linkify-it') || id.includes('node_modules/mdurl') || id.includes('node_modules/uc.micro') || id.includes('node_modules/punycode')) return 'markdown';
          return undefined;
        },
      },
    },
  },
});
