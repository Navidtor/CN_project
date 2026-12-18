import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    watch: {
      ignored: ['**/.verify_tmp/**', '**/.chrome-test-tmp/**'],
    },
  },
  preview: {
    host: true,
    port: 4173,
  },
});
