import { defineConfig } from 'vite';

// A relative base lets the same build run at a GitHub Pages project path,
// at a domain root, or from any sub-folder.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
});
