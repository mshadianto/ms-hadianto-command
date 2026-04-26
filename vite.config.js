import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base path: '/' for Cloudflare Pages, '/ms-hadianto-command/' for GitHub Pages.
// Set VITE_BASE=/ms-hadianto-command/ when building for GH Pages.
const base = process.env.VITE_BASE || '/';

export default defineConfig({
  base,
  plugins: [react()],
  server: { port: 5173, host: true },
  build: {
    target: 'es2022',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
