import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, every /api request is forwarded to the Java backend on port 8080,
// so the browser only ever talks to one origin (no CORS setup needed).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:8080' } },
});
