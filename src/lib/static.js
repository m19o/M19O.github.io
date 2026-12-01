// m19o static: every post picture is an analogue TV tuning in, with the post's word as the
// signal coming through the snow. The master copy is code/static.js in the m19o design system.
//
// The word comes from the post, the tint from its topic, the number of interference bands from
// its sections, and longer posts get heavier snow. Seeded by the post's slug, so the still frame
// never changes. Hovering a card makes the snow move and the picture lose and regain its tuning.

/** Tints by topic: background and signal colour. */
export const TINTS = {
  'AI security': { bg: [10, 9, 26], sig: [140, 214, 110] },
  'Active Directory': { bg: [6, 10, 26], sig: [120, 190, 255] },
  Research: { bg: [18, 8, 6], sig: [243, 180, 86] },
  HackTheBox: { bg: [5, 10, 8], sig: [125, 255, 179] },
  CTF: { bg: [14, 6, 20], sig: [255, 120, 150] },
};

export function rng(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function valueNoise(r) {
  const T = new Float32Array(4096);
  for (let i = 0; i < T.length; i++) T[i] = r();
  const at = (i, j) => T[(i & 63) | ((j & 63) << 6)];
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = s(x - i), fy = s(y - j);
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

/** Set up a canvas: returns a function that draws one frame. */
export function prepare(cv, o = {}) {
  const W = cv.width, H = cv.height, r = rng(o.seed || 'm19o'), n = valueNoise(r);
  const T = TINTS[o.topic || ''] || TINTS['AI security'];
  const bands = Math.max(1, Math.min(6, o.bands || 2)), heavy = Math.max(0.6, Math.min(1.6, o.density || 1));

  // The word, as a mask
  const mc = document.createElement('canvas'); mc.width = W; mc.height = H;
  const c = mc.getContext('2d');
  let px = H * 0.52; const f = (p) => `800 ${p}px "Schibsted Grotesk", system-ui, sans-serif`;
  c.font = f(px); const tw = c.measureText(o.word || '').width;
  if (tw > W * 0.5) { px *= W * 0.5 / tw; c.font = f(px); }
  c.filter = `blur(${Math.max(0.5, H / 140)}px)`;
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(o.word || '', W * (0.58 + r() * 0.06), H * 0.5);
  const md = c.getImageData(0, 0, W, H).data, mask = new Float32Array(W * H);
  for (let i = 0; i < mask.length; i++) mask[i] = md[i * 4] / 255;

  // Fixed per-picture parts: row wobble, interference bands, vignette, scanlines
  const wob = new Float32Array(H), bandRow = new Float32Array(H), vig = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    wob[y] = (n(y / (H / 14), 3.3) - 0.5) * H * 0.05;
    let b = 0; for (let k = 0; k < bands; k++) b += Math.max(0, Math.sin((y / H) * Math.PI * (k + 1.3) + k * 1.7)) ** 6;
    bandRow[y] = Math.min(1, b);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x / W - 0.5) * 1.6, dy = (y / H - 0.5) * 1.4;
    vig[y * W + x] = 1 - 0.55 * Math.pow(dx * dx + dy * dy, 1.2);
  }
  const line = Math.max(2, Math.round(H / 100)), split = Math.max(1, Math.round(H / 90));
  const snowC = [200 * 0.65 + T.sig[0] * 0.35, 205 * 0.65 + T.sig[1] * 0.35, 220 * 0.65 + T.sig[2] * 0.35];
  const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;

  /**
   * @param rand  random source for the snow (seeded for the still frame)
   * @param roll  vertical position of the rolling sync band, 0..1
   * @param lose  0 = tuned in, 1 = lost: more wobble and colour split, weaker signal
   */
  return function frame(rand = r, roll = 0.35, lose = 0) {
    const amp = 1 + lose * 5, sp = Math.round(split * (1 + lose * 4)), sigK = 0.95 * (1 - 0.65 * lose);
    const rollY = roll * H, rollH = H * 0.1;
    for (let y = 0; y < H; y++) {
      const inRoll = Math.abs(y - rollY) < rollH ? 1 : 0;
      const shift = Math.round(wob[y] * amp * (1 + inRoll * 2) + (lose ? (rand() - 0.5) * lose * H * 0.04 : 0));
      const sl = (y % line) < line / 2 ? 1 : 0.62;
      const bnd = 0.55 + 0.45 * bandRow[y] + inRoll * 0.25;
      for (let x = 0; x < W; x++) {
        const xs = x - shift, k = y * W + x;
        const mR = xs - sp >= 0 && xs - sp < W ? mask[y * W + xs - sp] : 0;
        const mG = xs >= 0 && xs < W ? mask[y * W + xs] : 0;
        const mB = xs + sp >= 0 && xs + sp < W ? mask[y * W + xs + sp] : 0;
        const v = rand() * bnd * 0.72 * heavy;
        const b0 = T.bg[0] + (snowC[0] - T.bg[0]) * v, b1 = T.bg[1] + (snowC[1] - T.bg[1]) * v, b2 = T.bg[2] + (snowC[2] - T.bg[2]) * v;
        const g = sl * vig[k], o4 = k * 4;
        d[o4] = (b0 + mR * (T.sig[0] * 1.1 - b0) * sigK) * g;
        d[o4 + 1] = (b1 + mG * (T.sig[1] * 1.1 - b1) * sigK) * g;
        d[o4 + 2] = (b2 + mB * (T.sig[2] * 1.1 - b2) * sigK) * g;
        d[o4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    if (o.year) {
      ctx.font = `400 ${Math.max(11, Math.round(H * 0.075))}px "Martian Mono", ui-monospace, monospace`;
      ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(o.year, H * 0.08, H * 0.08);
    }
  };
}

/** Draw the still frame. */
export function drawStatic(cv, o) { prepare(cv, o)(); }

/** Draw every canvas matching `selector` when it scrolls near; hovering its card animates it. */
export function drawAll(selector = 'canvas[data-static]') {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const todo = [...document.querySelectorAll(selector + ':not([data-done])')];
  todo.forEach((c) => c.setAttribute('data-done', ''));
  const go = (c) => {
    const d = c.dataset, dpr = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth;
    if (w) { c.width = Math.round(w * dpr); c.height = Math.round(c.width / 3); }
    const frame = prepare(c, { seed: d.seed, word: d.word, year: d.year, topic: d.topic, bands: +d.bands || 2, density: +d.density || 1 });
    frame();
    if (still) return;
    const host = c.closest('a, .card') || c;
    let raf = 0, t0 = 0;
    const tick = (t) => {
      if (!t0) t0 = t;
      const s = (t - t0) / 1000;
      const lose = Math.max(0, 1 - s / 0.45) ** 2;          // loses tuning, then settles
      frame(Math.random, (s * 0.35) % 1.2 - 0.1, lose);
      raf = requestAnimationFrame(tick);
    };
    host.addEventListener('mouseenter', () => { t0 = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
    host.addEventListener('mouseleave', () => { cancelAnimationFrame(raf); frame(); });
    host.addEventListener('focus', () => { t0 = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
    host.addEventListener('blur', () => { cancelAnimationFrame(raf); frame(); });
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { io.unobserve(e.target); go(e.target); }
  }), { rootMargin: '200px' });
  document.fonts.ready.then(() => todo.forEach((c) => io.observe(c)));
}
