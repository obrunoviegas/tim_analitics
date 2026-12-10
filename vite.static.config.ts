// Build estático do simulador A SALA (para publicar como página única).
// Uso: npx vite build --config vite.static.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('./static', import.meta.url)),
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  define: { 'import.meta.env.VITE_STATIC': JSON.stringify('1') },
  build: {
    outDir: fileURLToPath(new URL('./dist-static', import.meta.url)),
    emptyOutDir: true,
    assetsInlineLimit: 100000,
  },
});
