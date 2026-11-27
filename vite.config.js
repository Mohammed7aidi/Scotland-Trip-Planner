import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the built files use relative paths, so the same build
// works on Netlify, Vercel, GitHub Pages or any static host.
export default defineConfig({
  plugins: [react()],
  base: './',
});
