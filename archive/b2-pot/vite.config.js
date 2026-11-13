import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// B2 pot pages: the first pot, Variant B2 and Variant B2 with the rest mode (draws only while the hover moves)
export default defineConfig({
  server: { port: 5199, strictPort: true },
  preview: { port: 5199, strictPort: true },
  build: {
    chunkSizeWarningLimit: 600,  // three.js alone is 526 kB
    rolldownOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        v4b2: resolve(import.meta.dirname, 'v4b2.html'),
        'v4b2-rest': resolve(import.meta.dirname, 'v4b2-rest.html'),
      },
    },
  },
});
