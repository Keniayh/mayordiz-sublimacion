import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

// Dos páginas: la tienda (index.html) y el panel (panel/index.html).
// Así el cliente nunca descarga el código del panel.
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: { '@': resolve(root, 'src') }
  },
  build: {
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      input: {
        tienda: resolve(root, 'index.html'),
        panel: resolve(root, 'panel/index.html')
      }
    }
  }
});
