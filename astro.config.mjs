// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  devToolbar: { enabled: false },
  integrations: [react()],
  vite: {
    // Prepare both viewer modules before the first gallery opens in development.
    optimizeDeps: { include: ["photoswipe/lightbox", "photoswipe"] },
  },
});
