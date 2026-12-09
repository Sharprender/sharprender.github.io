import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  plugins: [handlebars({ partialDirectory: resolve(import.meta.dirname, 'partials') })],
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
