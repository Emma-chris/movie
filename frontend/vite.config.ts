import { defineConfig } from 'vite';

export default defineConfig(async () => {
  // dynamically import ESM-only plugins to avoid require() issues
  const { default: react } = await import('@vitejs/plugin-react');

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: process.env.VITE_API_URL || 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
