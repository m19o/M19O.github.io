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

// A post's signature: the noise image on its card is built from the post itself.
// word: hidden in the noise. Set `signature: WORD` in a post's front matter, or one is picked here.
// bands: one wavy band per section of the post (1 to 6). density: longer posts get busier noise.
const SIGNATURE_WORDS = [
  [/Meta-AI-Agent/i, 'AUTHZ'], [/Perplexity/i, 'COMET'], [/Phishing-LLMs/i, 'PHISH'],
  [/Cybersecurity-easy/i, 'EASY?'], [/Cloudtrail/i, 'TRAIL'], [/HTB-Business/i, 'CTF'],
  [/CRTE/i, 'CRTE'], [/LDAP/i, 'LDAP'], [/Enum-the-AD/i, 'ENUM'], [/Bank-Pirate/i, 'PIRATE'],
  [/ASCWG/i, 'ASCWG'], [/first-0day/i, '0DAY'], [/BreadCrumbs/i, 'CRUMBS'], [/Sneakymailer/i, 'SNEAKY'],
  [/Traceback/i, 'TRACEBACK'], [/(?:Hackthebox|HackTheBox|Hack-the-box)-([A-Za-z]+)/i, null],
];
export function signatureOf(post) {
  let word = post.data.signature;
  if (!word) {
    for (const [re, w] of SIGNATURE_WORDS) {
      const m = post.id.match(re);
      if (m) { word = w || m[1]; break; }
    }
  }
  if (!word) word = (post.data.tags[0] || post.data.title.split(/\s+/)[0] || 'm19o');
  const body = post.body || '';
  const sections = (body.match(/^#{1,3}\s+\S/gm) || []).length + (body.match(/<h[1-3][\s>]/gi) || []).length;
  return {
    word: String(word).toUpperCase().slice(0, 10),
    year: String(post.data.date.getFullYear()),
    topic: topicOf(post),
    bands: Math.max(1, Math.min(6, Math.round(sections / 2) || 1)),
    density: Math.max(0.6, Math.min(1.6, readingMinutes(post) / 8)),
  };
}
