import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The build inlines JS, CSS and fonts into one HTML file so it can be opened straight from disk.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  server: { open: '/dev.html' },
  build: { rollupOptions: { input: 'dev.html' }, assetsInlineLimit: 100000000 },
});
