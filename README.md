# m19o.github.io

Security research from Egypt, by Mohamed AbuMuslim. Built with [Astro](https://astro.build)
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

The blog shares its fonts (Schibsted Grotesk, Martian Mono) and colour rule (green = signal, red = crack, gold = fix) with m19o.com. The logo is Mohamed's vector portrait on a transparent background (`public/assets/img/brand/logo.png`). Every post has its own cover, printed as an instrument plate in the same language as the rest of the site; see "The card picture" below. Brand files (logo, favicon, icons, share image) are in `public/assets/img/brand/`.

### The card picture

Every post has its own cover: a drawing of its subject, printed as an instrument plate so it matches the pyramid scan and the figures. The plate is shared by every cover: navy grid paper, a faint signal-green outline offset behind the drawing, a trace in the background, callout lines with mono labels, and corner marks. What changes per post is the drawing, its two accent colours, its trace and its labels. Covers show on the homepage cards and at the top of each post.

- The drawing for each cover is an SVG in `src/art/<name>.svg`, on a 640 × 360 canvas.
- `src/art/index.js` maps each post to its drawing, its accents (`a`, `b`), its trace (`reticle`, `tracks`, `wire`, `contour`, `seismo`, `floor`, `guilloche`, `sine`, `plot`, `bars`, `ruler` or `radar`) and its callouts. A callout is `[label, pointX, pointY, elbowX, elbowY, 'l' or 'r']`: the line runs from the point to the elbow, and the label sits on a line running left or right from the elbow. Labels name something real from the post (a tool, a CVE, a technique), not decoration.
- Inside the SVG, use the shared classes so colours come from the plate: `cr` light, `i` ink, `fa` and `fb` the two accents, `fp` the plate, `st`/`st3` ink outlines, `dots` halftone. Wrap the main shapes in `<g class="sh">` to give them the green offset outline. The shared filter and patterns live in `src/components/ArtDefs.astro`; the plate itself is `src/components/PostArt.astro`.
- Share images: each post's cover is also saved as a 1200 × 630 picture in `public/assets/img/og/<post id>.jpg`, used when the post is shared on X, LinkedIn or Slack. A post with its own `image:` in front matter uses that instead; a new post with neither falls back to `og_blog.jpg`.
- A new post without an entry gets a fallback cover: its word in big letters on the plate, in its topic's accents. The fallback word is picked automatically; to choose it yourself, add a line to the post's front matter:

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
| `src/components/Scan.astro` | The pyramid muon scan on the home page |
| `src/lib/m19o-viz.js`, `src/styles/m19o-viz.css` | The diagram kit |
| `src/styles/global.css`, `prose.css` | The Instruments look, and the reading styles for posts |
| `src/components/Wire.astro` | The newest post's title, decoded from a serial trace, under the scan |
| `src/components/Repairs.astro` | The gold-mended bowl at the bottom of the home page, linked to the Meta post's fixes |
| `src/components/Survey.astro` | The island map of topics on the Topics page |
| `src/components/PostArt.astro`, `src/art/` | The cover for each post |
| `src/styles/instruments-code.json` | The code colour theme |
| `public/` | Files served as-is: images, favicons, `agent-wars.html` |
