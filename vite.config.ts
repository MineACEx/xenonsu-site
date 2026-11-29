import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative-free base: the site is served from the domain root, so absolute
// paths are correct both on xenonsu.cn and on the github.io fallback.
export default defineConfig({
  base: '/',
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
