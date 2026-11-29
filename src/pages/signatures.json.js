// Every post's picture settings, so m19o.com can draw the same picture for the same post.
import { allPosts, signatureOf, postUrl } from '../lib/posts.js';

export async function GET() {
  const posts = await allPosts();
  const out = {};
  for (const p of posts) out[p.id] = { ...signatureOf(p), url: new URL(postUrl(p), import.meta.env.SITE).href };
  return new Response(JSON.stringify(out, null, 2), { headers: { 'Content-Type': 'application/json' } });
}
