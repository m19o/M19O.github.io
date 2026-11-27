// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import expressiveCode, { ExpressiveCodeTheme } from 'astro-expressive-code';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';
import { pluginCollapsibleSections } from '@expressive-code/plugin-collapsible-sections';
import fs from 'node:fs';
import remarkBlog from './src/plugins/remark-blog.mjs';

const shafra = ExpressiveCodeTheme.fromJSONString(fs.readFileSync('./src/styles/shafra-code.json', 'utf8'));

export default defineConfig({
  site: 'https://m19o.github.io',
  // Same URLs as the Jekyll site: /posts/<slug>/, /tags/<tag>/, /categories/<cat>/
  trailingSlash: 'always',
  integrations: [
    expressiveCode({
      themes: [shafra],
      plugins: [pluginLineNumbers(), pluginCollapsibleSections()],
      defaultProps: {
        showLineNumbers: false,
        overridesByLang: { 'bash,sh,shell,zsh,powershell,ps1,ps,console,cmd': { frame: 'terminal' } },
      },
      styleOverrides: {
        borderRadius: '2px',
        borderColor: 'rgba(224,177,88,.18)',
        codeFontFamily: "'IBM Plex Mono', ui-monospace, monospace",
        codeFontSize: '0.86rem',
        codeLineHeight: '1.7',
        uiFontFamily: "'IBM Plex Sans', system-ui, sans-serif",
        codePaddingInline: '1.15rem',
        frames: {
          shadowColor: 'transparent',
          editorActiveTabIndicatorTopColor: '#e0b158',
          editorTabBarBackground: '#0b0c11',
          terminalTitlebarBackground: '#0b0c11',
          terminalTitlebarBorderBottomColor: 'rgba(224,177,88,.14)',
          terminalTitlebarDotsForeground: '#3a3d46',
          terminalTitlebarDotsOpacity: '1',
          terminalBackground: '#05060a',
          frameBoxShadowCssValue: 'none',
          inlineButtonBorder: 'rgba(224,177,88,.35)',
          inlineButtonForeground: '#e0b158',
          tooltipSuccessBackground: '#4fd1b8',
          tooltipSuccessForeground: '#08090d',
        },
        textMarkers: {
          markBackground: 'rgba(224,177,88,.10)',
          markBorderColor: '#e0b158',
          insBackground: 'rgba(79,209,184,.10)',
          insBorderColor: '#4fd1b8',
          delBackground: 'rgba(255,91,74,.10)',
          delBorderColor: '#ff5b4a',
        },
      },
    }),
    mdx(),
    sitemap(),
  ],
  markdown: {
    remarkPlugins: [remarkBlog],
  },
});
