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

The blog shares its fonts (Schibsted Grotesk, Martian Mono) and colour rule (green = signal, red = crack, gold = fix) with m19o.com. The logo is Mohamed's vector portrait (`public/assets/img/brand/logo.png`), the same one the portfolio uses as its icon. Every post has its own cover art, drawn in a shared retro-print style; see "The card picture" below. Brand files (logo, favicon, icons, share image) are in `public/assets/img/brand/`.

### The card picture

Every post has its own cover, drawn in one retro-print style: a few flat ink colours, thick ink outlines, an offset shadow like slightly misaligned printing, halftone dots, paper grain, and a motif behind the subject. Each cover has its own subject, palette and issue number (No. 01 is the oldest post). Covers show on the homepage cards and at the top of each post.

- The subject of each cover is an SVG in `src/art/<name>.svg`, drawn on a 640 × 360 canvas.
- `src/art/index.js` maps each post to its SVG, its palette (`plate`, `plate2`, `a`, `b`) and its background motif (`sunburst`, `rings`, `horizon`, `grid`, `waves` or `stars`).
- Inside the SVG, use the shared classes so colours come from the palette: `cr` cream, `i` ink, `fa` and `fb` the two spot inks, `fp`/`fp2` the plate, `st`/`st3` ink outlines, `dots` halftone. Wrap the main shapes in `<g class="sh">` for the offset print shadow. The shared filters live in `src/components/ArtDefs.astro`.
- A new post without an entry gets a fallback cover: its word in big letters on its topic's palette. The fallback word is picked automatically; to choose it yourself, add a line to the post's front matter:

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
