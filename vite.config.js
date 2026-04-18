import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173
  },
  build: {
    lib: {
      entry: 'src/embed.js',
      name: 'TeachingEvalDashboard',
      fileName: 'teaching-eval-dashboard'
    },
    rollupOptions: {
      external: []
    }
  }
});
