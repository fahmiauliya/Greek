import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Multi-page build: the site root (index.html runs the scroll9 hero) plus the named versions.
// Everything in public/ (the maps and reveal frames) is copied to dist/ as is.
export default defineConfig({
  server: { port: 5200, strictPort: true },
  preview: { port: 5200, strictPort: true },
  build: {
    chunkSizeWarningLimit: 600,  // three.js alone is 526 kB
    rolldownOptions: {          // Vite 8's name for build.rollupOptions (the old name still works but is deprecated)
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        'hero-v7-scroll9': resolve(import.meta.dirname, 'hero-v7-scroll9.html'),
        'hero-v7-scroll8': resolve(import.meta.dirname, 'hero-v7-scroll8.html'),
        'hero-v7-scroll7': resolve(import.meta.dirname, 'hero-v7-scroll7.html'),
        'hero-v7-reveal5': resolve(import.meta.dirname, 'hero-v7-reveal5.html'),
        'hero-v7-reveal4': resolve(import.meta.dirname, 'hero-v7-reveal4.html'),
      },
    },
  },
});
