import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://euairporttransfers.com',
  trailingSlash: 'always',
  redirects: { '/': '/en/' },
});
