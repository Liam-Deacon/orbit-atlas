import { defineConfig } from 'vite';
import { buildId } from './scripts/build-id.js';

// A relative base lets the same build run at a GitHub Pages project path,
// at a domain root, or from any sub-folder.
export default defineConfig({
  base: './',
  // Shown in the About window. See src/data/release.js.
  define: { __BUILD_ID__: JSON.stringify(buildId(process.env)) },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
});
