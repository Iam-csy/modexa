import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      port: 5173,
      // In development, calls to /api are forwarded to the Express server
      proxy: {
        '/api': env.VITE_DEV_PROXY_TARGET || 'http://localhost:5000',
      },
    },
  };
});
