import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // screens.js holds all 12 screens as one module; keep the warning quiet
    chunkSizeWarningLimit: 1500,
  },
});
