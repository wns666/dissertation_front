import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/evaluation': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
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
