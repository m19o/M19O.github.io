// m19o noise: the shared drawing code for the logo and for every post picture.
// The same file lives in both sites (blog: src/lib/noise.js, portfolio: lib/noise.js).
// Change it in one place, copy it to the other.
//
// A picture is a fake spectrogram: background noise, one wavy band per section of
// the post, and a hidden word that shows up as stronger signal. Seeded by a string,
// so the same post draws the same picture on both sites.

/** Colour scales, dark to bright. One per blog topic. */
export const MAPS = {
  'AI security': [[0, 18, 14, 46], [0.3, 46, 32, 120], [0.55, 24, 128, 150], [0.8, 140, 214, 110], [1, 246, 224, 94]],
  HackTheBox: [[0, 6, 14, 10], [0.35, 10, 60, 34], [0.65, 40, 170, 90], [0.88, 125, 255, 179], [1, 235, 255, 240]],
  CTF: [[0, 16, 8, 26], [0.35, 70, 20, 90], [0.65, 170, 50, 140], [0.88, 255, 120, 150], [1, 255, 225, 220]],
  'Active Directory': [[0, 6, 12, 30], [0.35, 18, 40, 100], [0.65, 40, 110, 200], [0.88, 120, 200, 255], [1, 230, 245, 255]],
  Research: [[0, 20, 10, 8], [0.35, 80, 30, 20], [0.65, 190, 90, 40], [0.88, 243, 190, 90], [1, 255, 240, 200]],
};
export const MUON = MAPS['AI security'];

function cmap(stops, v) {
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const a = stops[i - 1], b = stops[i], t = (v - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
    }
  }
  return stops[stops.length - 1].slice(1);
}

export function rng(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * Draw a noise picture into a canvas.
 * @param {HTMLCanvasElement} cv
 * @param {{seed?: string, word?: string, year?: string, topic?: string, bands?: number,
 *          density?: number, align?: 'left'|'center'|'right', size?: number, maxW?: number,
 *          boost?: number, holes?: number}} o
 */
export function drawNoise(cv, o = {}) {
  const W = cv.width, H = cv.height, r = rng(o.seed || 'm19o');
  const stops = MAPS[o.topic || ''] || MUON;
  const bands = o.bands || 2, density = o.density || 1, boost = o.boost ?? 0.75, holes = o.holes ?? 0.18;
  const align = o.align || 'right';

  // The hidden word, sized to fit
  const m = document.createElement('canvas'); m.width = W; m.height = H;
  const mc = m.getContext('2d');
  let size = H * (o.size || 0.42);
  const font = (px) => `800 ${px}px "Schibsted Grotesk", system-ui, sans-serif`;
  mc.font = font(size);
  const maxW = W * (o.maxW || 0.62), tw = mc.measureText(o.word || '').width;
  if (tw > maxW) { size *= maxW / tw; mc.font = font(size); }
  mc.fillStyle = '#fff'; mc.textAlign = align; mc.textBaseline = 'middle';
  const x0 = align === 'right' ? W - H * 0.2 : align === 'left' ? H * 0.2 : W / 2;
  mc.fillText(o.word || '', x0, H / 2 + H * 0.03);
  const mk = mc.getImageData(0, 0, W, H).data;

  // One band per section
  const k160 = H / 160, lw = Math.max(1.2, H / 130);
  const tracks = Array.from({ length: bands }, (_, i) => ({
    f: H * (0.1 + (0.75 * (i + 0.5)) / bands + (r() - 0.5) * 0.08), p: r() * 6, a: (4 + r() * 8) * k160,
  }));

  const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = -Math.log(1 - r() * 0.999) * 0.12 * density + 0.3 * Math.exp(-(H - y) / (H / 4));
    for (const t of tracks) if (Math.abs(y - (H - t.f - t.a * Math.sin(x / ((28 + t.f * 0.3 / k160) * k160) + t.p))) < lw) s += 0.24;
    const k = (y * W + x) * 4, g = r();
    s += (mk[k] / 255) * boost * (g < holes ? 0.15 : 0.55 + 0.7 * g);
    const v = Math.min(1, Math.log1p(s * 4) / Math.log1p(5));
    const c = cmap(stops, v);
    img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  // The year, small in the corner, like a reading's timestamp
  if (o.year) {
    ctx.font = `400 ${Math.max(11, Math.round(H * 0.085))}px "Martian Mono", ui-monospace, monospace`;
    ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(o.year, H * 0.08, H * 0.08);
  }
}

/** Draw every canvas matching `selector` when it scrolls near, after fonts load. Reads data-* attributes. */
export function drawAll(selector = 'canvas[data-noise]') {
  const todo = [...document.querySelectorAll(selector + ':not([data-done])')];
  todo.forEach((c) => c.setAttribute('data-done', ''));
  const go = (c) => {
    const d = c.dataset;
    drawNoise(c, { seed: d.seed, word: d.word, year: d.year, topic: d.topic, bands: +d.bands || 2, density: +d.density || 1 });
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { io.unobserve(e.target); go(e.target); }
  }), { rootMargin: '200px' });
  document.fonts.ready.then(() => todo.forEach((c) => io.observe(c)));
}
