// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import expressiveCode, { ExpressiveCodeTheme } from 'astro-expressive-code';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';
import { pluginCollapsibleSections } from '@expressive-code/plugin-collapsible-sections';
import fs from 'node:fs';
import remarkBlog from './src/plugins/remark-blog.mjs';
import { postSlug } from './src/lib/slug.js';

// Each post's date (or last_modified_at), so the sitemap can tell search engines when it changed
const POSTS = './src/content/posts';
const postDates = new Map(
  fs.readdirSync(POSTS).filter((f) => /\.mdx?$/.test(f)).map((f) => {
    const fm = (fs.readFileSync(`${POSTS}/${f}`, 'utf8').match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
    const pick = (k) => (fm.match(new RegExp(`^${k}:\\s*["']?([^"'\\n]+)`, 'm')) || [])[1];
    const raw = pick('last_modified_at') || pick('date') || f.slice(0, 10);
    return [`/posts/${postSlug(f)}/`, new Date(raw)];
  }),
);

const instruments = ExpressiveCodeTheme.fromJSONString(fs.readFileSync('./src/styles/instruments-code.json', 'utf8'));

export default defineConfig({
  site: 'https://m19o.github.io',
  // Same URLs as the Jekyll site: /posts/<slug>/, /tags/<tag>/, /categories/<cat>/
  trailingSlash: 'always',
  // PREVIEW=1 builds a copy for the clickable preview (its host reserves folders that start with "_")
  outDir: process.env.PREVIEW ? './dist-preview' : './dist',
  build: { assets: process.env.PREVIEW ? 'astro-assets' : '_astro' },
  integrations: [
    expressiveCode({
      themes: [instruments],
      plugins: [pluginLineNumbers(), pluginCollapsibleSections()],
      defaultProps: {
        showLineNumbers: false,
        overridesByLang: { 'bash,sh,shell,zsh,powershell,ps1,ps,console,cmd': { frame: 'terminal' } },
      },
      styleOverrides: {
        borderRadius: '2px',
        borderColor: '#262b4d',
        codeFontFamily: "'Martian Mono', ui-monospace, monospace",
        codeFontSize: '13px',
        codeLineHeight: '1.75',
        uiFontFamily: "'Schibsted Grotesk', system-ui, sans-serif",
        codePaddingInline: '1.15rem',
        frames: {
          shadowColor: 'transparent',
          editorActiveTabIndicatorTopColor: '#7dffb3',
          editorTabBarBackground: '#0f1120',
          terminalTitlebarBackground: '#0f1120',
          terminalTitlebarBorderBottomColor: '#262b4d',
          terminalTitlebarDotsForeground: '#343a66',
          terminalTitlebarDotsOpacity: '1',
          terminalBackground: '#090a12',
          frameBoxShadowCssValue: 'none',
          inlineButtonBorder: 'rgba(125,255,179,.4)',
          inlineButtonForeground: '#7dffb3',
          tooltipSuccessBackground: '#7dffb3',
          tooltipSuccessForeground: '#090a12',
        },
        textMarkers: {
          markBackground: 'rgba(125,255,179,.10)',
          markBorderColor: '#7dffb3',
          insBackground: 'rgba(243,207,107,.12)',
          insBorderColor: '#f3cf6b',
          delBackground: 'rgba(255,107,87,.12)',
          delBorderColor: '#ff6b57',
        },
      },
    }),
    mdx(),
    sitemap({
      serialize(item) {
        const d = postDates.get(new URL(item.url).pathname);
        if (d && !isNaN(d.getTime())) item.lastmod = d.toISOString();
        return item;
      },
    }),
  ],
  markdown: {
    remarkPlugins: [remarkBlog],
  },
});
