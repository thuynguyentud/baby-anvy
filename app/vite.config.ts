import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths, so the build works under any GitHub Pages folder.
  base: './',
  plugins: [react()],
  // Listen on every network interface, so a phone on the same Wi-Fi can open the app.
  server: { host: true },
});
