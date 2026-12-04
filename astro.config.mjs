// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://rolelens.com',
  // Astro components (.astro) are server-rendered to static HTML by default.
  // Keep this a static site unless a server adapter is actually needed.
  output: 'static',
  devToolbar: { enabled: true },
});
