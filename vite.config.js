import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Keep the game scripts as classic scripts so index.html also runs from file://.
// Vite leaves those script tags untouched, so copy their files beside the built HTML.
export default defineConfig({
  plugins: [{
    name: 'copy-classic-game-scripts',
    closeBundle() {
      const output = resolve('dist/src');
      mkdirSync(output, { recursive: true });
      for (const file of ['logic-core.js', 'main.js']) {
        copyFileSync(resolve('src', file), resolve(output, file));
      }
    },
  }],
});
