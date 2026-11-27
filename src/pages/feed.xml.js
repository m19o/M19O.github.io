import rss from '@astrojs/rss';
import { allPosts, excerpt, postUrl } from '../lib/posts.js';
import { SITE } from '../lib/site.js';

// Same address as the old jekyll-feed, so existing subscribers keep receiving posts.
export async function GET(context) {
  const posts = await allPosts();
  return rss({
    title: SITE.fullTitle,
    description: SITE.description,
    site: context.site,
    trailingSlash: true,
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: excerpt(p, 300),
      link: postUrl(p),
      categories: [...p.data.categories, ...p.data.tags],
    })),
  });
}
