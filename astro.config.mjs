import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
export default defineConfig({
  site: 'https://componentsprogramming.com',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    server: {
      proxy: {
        // The authors allow browser fetches from the production domain.
        '/__eop-dev.pdf': {
          target: 'https://elementsofprogramming.com',
          changeOrigin: true,
          rewrite: () => '/eop.pdf',
        },
      },
    },
  },
  markdown: {
    processor: satteri(),
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
