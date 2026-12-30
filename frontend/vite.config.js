import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Vite settings: React support plus Tailwind CSS.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Settings for the tests (npm test). They always use the stand-in data.
  test: {
    environment: 'node',
    env: { VITE_USE_MOCKS: 'true' },
    setupFiles: ['./src/test/setup.js'],
  },
});
