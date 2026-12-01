// Markdown compatibility for posts written for Jekyll/Chirpy, plus the m19o diagram kit.
//
// 1. {% include viz.html post="meta-ai" id="maze" %} becomes a diagram, with its data
//    read from src/data/viz/<post>.yml (same format as before, see PUBLISHING.md).
// 2. ```mermaid blocks become <pre class="mermaid"> and are drawn in the browser.
// 3. Relative image paths are resolved against the post's media_subpath, like Chirpy did.
// 4. Headings move down a level when a post uses '#', so the title stays the only H1.
import fs from 'node:fs';
import path from 'node:path';
import { load as yamlLoad } from 'js-yaml';
import { visit, SKIP } from 'unist-util-visit';

const VIZ_DIR = path.resolve('./src/data/viz');
const cache = new Map();
function vizData(post) {
  if (!cache.has(post)) {
    const file = path.join(VIZ_DIR, post + '.yml');
    if (!fs.existsSync(file)) throw new Error(`m19o-viz: no data file src/data/viz/${post}.yml`);
    cache.set(post, yamlLoad(fs.readFileSync(file, 'utf8')));
  }
  return cache.get(post);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

// Quotes may arrive "curly" if smart typography ran first.
const INCLUDE = /^\s*\{%\s*include\s+viz\.html\s+post=["“”]([^"“”]+)["“”]\s+id=["“”]([^"“”]+)["“”]\s*%\}\s*$/;

export function figureHtml(post, id) {
  const d = vizData(post)[id];
  if (!d) throw new Error(`m19o-viz: no diagram "${id}" in src/data/viz/${post}.yml`);
  const json = JSON.stringify(d).replace(/</g, '\\u003c');
  return `<figure class="vz" id="vz-${esc(post)}-${esc(id)}"><script type="application/json">${json}</script>` +
    `<noscript><p class="vz-nojs">${esc(d.title || 'Diagram')}. This diagram needs JavaScript.</p></noscript>` +
    (d.caption ? `<figcaption>${inline(d.caption)}</figcaption>` : '') + `</figure>`;
}

export default function remarkBlog() {
  return (tree, file) => {
    const fm = (file.data && file.data.astro && file.data.astro.frontmatter) || {};
    const sub = fm.media_subpath ? String(fm.media_subpath).replace(/\/?$/, '/') : null;

    visit(tree, (node, index, parent) => {
      // {% include viz.html ... %} on its own line
      if (node.type === 'paragraph' && node.children && node.children.length === 1 && node.children[0].type === 'text') {
        const m = node.children[0].value.match(INCLUDE);
        if (m && parent) {
          parent.children[index] = { type: 'html', value: figureHtml(m[1], m[2]) };
          fm.hasViz = true;
          return SKIP;
        }
      }
      if (node.type === 'code' && node.lang === 'mermaid' && parent) {
        parent.children[index] = { type: 'html', value: `<pre class="mermaid">${esc(node.value)}</pre>` };
        fm.hasMermaid = true;
        return SKIP;
      }
      if (node.type === 'image' && sub && node.url && !/^(https?:|\/|data:|#)/.test(node.url)) {
        node.url = sub + node.url;
      }
      if (node.type === 'html' && sub && /<img\b/i.test(node.value)) {
        node.value = node.value.replace(/(<img\b[^>]*\bsrc=")(?!https?:|\/|data:)([^"]+)"/gi, (_, a, u) => `${a}${sub}${u}"`);
      }
    });

    // 4. The post title is the page's only H1. Posts written with '#' sections move every heading down one level.
    // Older posts also write headings as HTML (<h1>…</h1>), so those move down too.
    const heads = [], htmls = [];
    visit(tree, (n) => { if (n.type === 'heading') heads.push(n); else if (n.type === 'html') htmls.push(n); });
    const hasH1 = heads.some((h) => h.depth === 1) || htmls.some((n) => /<h1[\s>]/i.test(n.value));
    if (hasH1) {
      for (const h of heads) h.depth = Math.min(6, h.depth + 1);
      for (const n of htmls) n.value = n.value.replace(/<(\/?)h([1-5])(?=[\s>])/gi, (_, sl, l) => `<${sl}h${Number(l) + 1}`);
    }
  };
}
