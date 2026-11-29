import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base, not '/'.
  //
  // On the custom domain the site is served from the root, where '/' works. But
  // the github.io fallback serves it from /xenonsu-site/, and an absolute base
  // sends every asset request to the origin root — index.html loads, nothing else
  // does, and the page is blank. './' resolves against the document URL, so one
// build works at a project path and at a domain root.
export default defineConfig({
  base: './',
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
