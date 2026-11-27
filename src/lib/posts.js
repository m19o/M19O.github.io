import { getCollection } from 'astro:content';
import { termSlug } from './slug.js';

export async function allPosts() {
  const posts = await getCollection('posts', ({ data }) => data.published !== false);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

// Plain text from Markdown and HTML, for excerpts and reading time.
export function plain(md = '') {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\{%[\s\S]*?%\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/[*_`>|#-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function excerpt(post, n = 190) {
  if (post.data.description && post.data.description.length > 40) return post.data.description;
  const t = plain(post.body);
  return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t;
}

export function readingMinutes(post) {
  const words = plain(post.body).split(' ').length + ((post.body || '').match(/```[\s\S]*?```/g) || []).join(' ').split(/\s+/).length * 0.3;
  return Math.max(1, Math.round(words / 220));
}

export const postUrl = (post) => `/posts/${post.id}/`;
export const fmtDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Cairo' });

export function terms(posts, key) {
  const m = new Map();
  for (const p of posts) for (const t of p.data[key]) {
    const s = termSlug(t);
    if (!m.has(s)) m.set(s, { name: t, slug: s, posts: [] });
    m.get(s).posts.push(p);
  }
  return [...m.values()].sort((a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name));
}

// Which shelf a post sits on, for colour and the topic filter.
export function topicOf(post) {
  const c = post.data.categories.map((x) => x.toLowerCase());
  const all = c.concat(post.data.tags.map((x) => x.toLowerCase()));
  if (all.some((x) => /^(llm|ai|ai-security)$|agent/.test(x))) return 'AI security';
  if (c.includes('htb')) return 'HackTheBox';
  if (c.includes('ctf')) return 'CTF';
  if (c.includes('research') || c.includes('publications')) return 'Research';
  if (all.includes('activedirectory')) return 'Active Directory';
  if (c.includes('reviews')) return 'Reviews';
  return c[0] ? post.data.categories[0] : 'Notes';
}
