import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { codeFrame } from './src/markdown/code-frame';
import { codeTheme } from './src/markdown/code-theme';
import { rehypeContent } from './src/markdown/rehype-content';
import { remarkAlerts } from './src/markdown/remark-alerts';

// Static site: every page is generated at build time from the Markdown in db/ (see docs/architecture.md).
export default defineConfig({
  site: process.env.SITE_URL,
  // GitHub Pages project sites live under /<repo>/; set BASE_PATH=/<repo>/ when building for one.
  base: process.env.BASE_PATH ?? '/',
  // Links always end in "/" (see src/lib/urls.ts); "ignore" also lets the dev server serve /<lang>/search.json.
  trailingSlash: 'ignore',
  vite: {
    // Mermaid is one large chunk, loaded only on pages that contain a diagram.
    build: { chunkSizeWarningLimit: 3000 },
  },
  markdown: {
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    shikiConfig: { theme: codeTheme as any, transformers: [codeFrame() as any] },
    processor: unified({
      remarkPlugins: [remarkMath, remarkAlerts],
      rehypePlugins: [rehypeKatex, rehypeContent],
    }),
  },
});
