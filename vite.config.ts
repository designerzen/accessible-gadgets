import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { renderPageChrome } from './src/page-markup';

function accessibleGadgetsHtmlPlugin(): Plugin {
  return {
    name: 'accessible-gadgets-html',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const slug = html.match(/<body[^>]*data-component="([^"]+)"/)?.[1];
        return html.replace('<!--ag:body-->', renderPageChrome(slug));
      },
    },
  };
}

export default defineConfig({
  plugins: [accessibleGadgetsHtmlPlugin()],
  // Relative assets work at the repository path, root domain, and nested pages.
  base: './',
  build: {
    rolldownOptions: {
      input: [resolve('index.html'), ...readdirSync('components').map(slug => resolve('components', slug, 'index.html')), resolve('components/slider/compact/index.html')],
    },
  },
});
