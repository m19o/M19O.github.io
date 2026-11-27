// URL helpers that reproduce Jekyll's, so every old link keeps working.

// Jekyll's slugify, "pretty" mode with case kept: used by Chirpy for /posts/:title/.
// "Hacking-AI-Browsers:-How-i-hacked-Perplexity" -> "Hacking-AI-Browsers-How-i-hacked-Perplexity"
export function postSlug(filename) {
  const base = filename.replace(/\.(md|mdx)$/i, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
  return base.replace(/[^\p{L}\p{N}._~!$&'()+,;=@]+/gu, '-').replace(/^-+|-+$/g, '');
}

// Jekyll's default slugify, used by Chirpy for tag and category pages.
// "ActiveDirectory" -> "activedirectory", "AI Security" -> "ai-security"
export function termSlug(name) {
  return String(name).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
}

export function postDate(filename, fm) {
  if (fm) return new Date(fm);
  const m = filename.match(/^(\d{4}-\d{2}-\d{2})-/);
  return m ? new Date(m[1] + 'T00:00:00+02:00') : new Date();
}
