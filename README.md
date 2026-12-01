# m19o.github.io

Security research from Egypt, by Mohamed Magdy AbuMuslim. Built with [Astro](https://astro.build)
in the Instruments look: a dark bench of instruments, every visual a reading, and diagrams that show the crack (red) and the fix (gold).

## Write a post

Add a Markdown file to `src/content/posts/`, named like before: `YYYY-MM-DD-Title-of-the-post.md`.

```yaml
---
title: "Hacking AI Browsers: How i hacked Perplexity"
date: 2026-02-03 10:00:00 +0200
categories: [Research, LLM]
tags: [prompt-injection, ai-security]
description: "One line that shows under the title and in search results."
image:                       # optional cover
  path: /assets/img/posts/my-post/cover.png
  alt: "What the cover shows"
media_subpath: /assets/img/posts/my-post/   # optional: lets you write ![x](shot.png)
---
```

The URL comes from the filename, exactly as Jekyll made it: `/posts/Title-of-the-post/`.
Put images in `public/assets/img/posts/<post>/`.

**Code.** Fenced code blocks get the Instruments theme, a copy button and terminal frames for shell
languages. Add a title with ` ```python title="agent.py" `, mark lines with `{3-5}`, and show a fix
with ` ```diff ` or `ins={4} del={3}`. Line numbers: `showLineNumbers`.

**Diagrams.** Put the data in `src/data/viz/<post>.yml` and place it in the post on its own line:

```liquid
{% include viz.html post="meta-ai" id="maze" %}
```

`PUBLISHING.md` explains the house style and every diagram type.

**Mermaid.** ` ```mermaid ` blocks are drawn in the browser in the blog's colours.

### The identity

The blog shares its fonts (Schibsted Grotesk, Martian Mono) and colour rule (green = signal, red = crack, gold = fix) with m19o.com. The logo is Mohamed's vector portrait (`public/assets/img/brand/logo.png`), the same one the portfolio uses as its icon. The static pictures on post cards belong to the blog only; `src/lib/static.js` draws them. Brand files (logo, favicon, icons, share image) are in `public/assets/img/brand/`.

### The card picture

Each post's card on the homepage gets a picture built from the post: an analogue TV tuning in, with the post's word as the signal coming through the snow. The tint comes from the topic, there is one interference band per pair of sections, and longer posts get heavier snow. Hovering a card makes the snow move and the picture lose and regain its tuning; with reduced motion it stays still. The word is picked automatically; to choose it yourself, add a line to the post's front matter:

```yaml
signature: AUTHZ
```

Keep it short (up to 10 characters).

## Run it

```sh
npm install
npm run dev       # http://localhost:4321, live reload
npm run build     # the full site in dist/, with the search index
npm run preview   # serve dist/ locally
```

Search (Ctrl K) is built by Pagefind during `npm run build`, so it works in `preview`, not in `dev`.

## Deploy

Pushing to `main` runs `.github/workflows/pages-deploy.yml`, which builds the site and publishes it
to GitHub Pages. In the repository settings, Pages must use **GitHub Actions** as its source
(it already does for the Jekyll site).

## Where things live

| Path | What |
|---|---|
| `src/content/posts/` | Posts (Markdown) |
| `src/data/viz/` | Diagram data, one file per post |
| `src/pages/` | Home, post, archive, tags, topics, about, 404, RSS |
| `src/components/Hero.astro` | The pyramid scene on the home page |
| `src/lib/m19o-viz.js`, `src/styles/m19o-viz.css` | The diagram kit |
| `src/styles/global.css`, `prose.css` | The Instruments look, and the reading styles for posts |
| `src/components/Scan, Wire, Signature, Survey, Deck, Repairs` | The homepage instruments; all are drawn from the real posts |
| `src/styles/instruments-code.json` | The code colour theme |
| `public/` | Files served as-is: images, favicons, `agent-wars.html` |
