import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { offline } from './offline';

export default defineConfig({
  // Relative paths, so the build works under any GitHub Pages folder.
  base: './',
  plugins: [react(), offline()],
  // Listen on every network interface, so a phone on the same Wi-Fi can open the app.
  server: { host: true },
});
