// m19o noise: the drawing code for every post picture.
// The master copy is code/noise.js in the m19o design system.
//
// A picture is a voiceprint: a spectrogram of a made-up recording, one phrase per
// pair of sections in the post, with the post's word hidden in it as horizontal
// lines, the way artists hide images in real spectrograms. Seeded by the post's
// slug, so the same post always draws the same picture.

/** Colour scales, dark to bright. One per blog topic. */
export const MAPS = {
  'AI security': [[0, 9, 8, 22], [0.22, 30, 20, 84], [0.45, 22, 96, 140], [0.7, 120, 206, 118], [0.88, 238, 226, 110], [1, 255, 250, 225]],
  HackTheBox: [[0, 5, 10, 9], [0.25, 10, 44, 28], [0.5, 26, 128, 76], [0.75, 110, 236, 160], [0.9, 200, 255, 220], [1, 245, 255, 248]],
  CTF: [[0, 12, 6, 20], [0.25, 54, 16, 74], [0.5, 150, 40, 128], [0.75, 250, 110, 140], [0.9, 255, 196, 180], [1, 255, 240, 236]],
  'Active Directory': [[0, 5, 9, 24], [0.25, 14, 34, 90], [0.5, 34, 98, 190], [0.75, 110, 186, 255], [0.9, 200, 230, 255], [1, 245, 250, 255]],
  Research: [[0, 14, 8, 6], [0.25, 64, 24, 16], [0.5, 170, 78, 36], [0.75, 243, 180, 86], [0.9, 255, 226, 170], [1, 255, 248, 232]],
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

// Smooth value noise on a seeded lattice
function makeNoise(r) {
  const T = new Float32Array(65536);
  for (let i = 0; i < T.length; i++) T[i] = r();
  const at = (i, j) => T[(i & 255) | ((j & 255) << 8)];
  const s = (t) => t * t * (3 - 2 * t);
  const n = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = s(x - i), fy = s(y - j);
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  return (x, y) => 0.55 * n(x, y) + 0.28 * n(x * 2.03, y * 2.03) + 0.17 * n(x * 4.1, y * 4.1);
}

const gauss = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));

/**
 * Draw a post picture into a canvas.
 * @param {HTMLCanvasElement} cv
 * @param {{seed?: string, word?: string, year?: string, topic?: string, bands?: number, density?: number}} o
 */
export function drawNoise(cv, o = {}) {
  const W = cv.width, H = cv.height, r = rng(o.seed || 'm19o'), fbm = makeNoise(r);
  const stops = MAPS[o.topic || ''] || MUON;
  const phrases = Math.max(1, Math.min(6, o.bands || 2)), density = o.density || 1;

  // Phrases laid out in time, with short silences between them
  const segs = [];
  let t = 0.03;
  const span = 0.94, gap = 0.035;
  const weights = Array.from({ length: phrases }, () => 0.7 + r() * 0.6);
  const wsum = weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < phrases; i++) {
    const len = (span - gap * (phrases - 1)) * weights[i] / wsum;
    segs.push({
      a: t, b: t + len,
      f0: 0.065 + r() * 0.04,                     // pitch, as a share of the height
      bend: (r() - 0.5) * 0.6, wob: 0.4 + r() * 0.9, ph: r() * 6.28,
      hiss: 0.5 + r() * 0.5,                       // a consonant-like burst at the start
      F1: 0.18 + r() * 0.15, F2: 0.48 + r() * 0.25, // formants: where harmonics are loud
    });
    t += len + gap;
  }

  // Per column: which phrase, its pitch and loudness
  const colSeg = new Int8Array(W), colF0 = new Float32Array(W), colEnv = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    const u = x / W;
    colSeg[x] = -1;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (u >= s.a && u <= s.b) {
        const p = (u - s.a) / (s.b - s.a);
        colSeg[x] = i;
        colF0[x] = s.f0 * (1 + s.bend * (p - 0.5) + 0.1 * Math.sin(p * 6.28 * s.wob + s.ph) + 0.1 * (fbm(u * 4, i * 7.3) - 0.5));
        colEnv[x] = Math.pow(Math.sin(Math.PI * p), 0.35) * (0.8 + 0.35 * fbm(u * 5, 3 + i));
      }
    }
  }

  // The hidden word, blurred so its lines come out soft
  const m = document.createElement('canvas'); m.width = W; m.height = H;
  const mc = m.getContext('2d');
  let size = H * 0.42;
  const font = (px) => `800 ${px}px "Schibsted Grotesk", system-ui, sans-serif`;
  mc.font = font(size);
  const maxW = W * 0.46, tw = mc.measureText(o.word || '').width;
  if (tw > maxW) { size *= maxW / tw; mc.font = font(size); }
  mc.filter = `blur(${Math.max(1, H / 180)}px)`;
  mc.fillStyle = '#fff'; mc.textAlign = 'right'; mc.textBaseline = 'middle';
  mc.fillText(o.word || '', W - H * 0.22, H * 0.47);
  const mk = mc.getImageData(0, 0, W, H).data;

  const sig = Math.max(0.004, 1.5 / H), lineGap = Math.max(3, H / 80);
  const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), px = img.data;
  for (let y = 0; y < H; y++) {
    const v = 1 - y / H;                                   // 0 at the bottom, like frequency
    const stripe = 0.5 + 0.5 * Math.cos((y / lineGap) * 6.283);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      // background hiss, louder near the bottom
      let e = (0.06 + 0.12 * fbm(u * 5, v * 9)) * density + 0.22 * Math.exp(-v * 9) * (0.6 + 0.6 * fbm(u * 3, 9));
      const si = colSeg[x];
      if (si >= 0) {
        const s = segs[si], f0 = colF0[x], env = colEnv[x];
        const form = 0.25 + gauss(v, s.F1, 0.07) + 0.75 * gauss(v, s.F2, 0.09);
        for (let k = 1; k * f0 < 0.98; k++) e += env * form * Math.pow(k, -0.6) * gauss(v, k * f0, sig) * 1.2;
      }
      // hiss: a short burst of broadband noise where each phrase starts, strongest up high
      for (let i = 0; i < segs.length; i++) {
        const d = (u - segs[i].a + 0.008) / 0.009;
        if (d > -1 && d < 1 && v > 0.35) e += segs[i].hiss * (1 - d * d) * Math.pow((v - 0.35) / 0.65, 0.7) * fbm(u * 80, v * 50) * 0.3;
      }
      const w = mk[(y * W + x) * 4] / 255;
      if (w > 0.01) e += w * (0.12 + 1.25 * Math.pow(stripe, 3));
      let val = 1 - Math.exp(-e * 1.55);
      val += (r() - 0.5) * 0.035;                          // film grain
      const c = cmap(stops, Math.max(0, Math.min(1, val)));
      const k4 = (y * W + x) * 4;
      px[k4] = c[0]; px[k4 + 1] = c[1]; px[k4 + 2] = c[2]; px[k4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Glow on the bright lines
  const g = document.createElement('canvas'); g.width = W; g.height = H;
  const gc = g.getContext('2d');
  gc.filter = `blur(${Math.max(2, H / 40)}px) brightness(1.1)`;
  gc.drawImage(cv, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.5;
  ctx.drawImage(g, 0, 0);
  ctx.restore();

  // Vignette
  const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.3, W * 0.5, H * 0.5, W * 0.62);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

  // Instrument marks: frequency ticks on the left, time ticks along the bottom, the year
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = Math.max(1, H / 220);
  ctx.beginPath();
  for (let i = 1; i < 4; i++) { const yy = Math.round(H * i / 4) + 0.5; ctx.moveTo(0, yy); ctx.lineTo(H * 0.035, yy); }
  for (let i = 1; i < 12; i++) { const xx = Math.round(W * i / 12) + 0.5; ctx.moveTo(xx, H); ctx.lineTo(xx, H - H * (i % 3 ? 0.025 : 0.05)); }
  ctx.stroke();
  if (o.year) {
    ctx.font = `400 ${Math.max(11, Math.round(H * 0.075))}px "Martian Mono", ui-monospace, monospace`;
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(o.year, H * 0.08, H * 0.08);
  }
}

/** Draw every canvas matching `selector` when it scrolls near, after fonts load. Reads data-* attributes. */
export function drawAll(selector = 'canvas[data-noise]') {
  const todo = [...document.querySelectorAll(selector + ':not([data-done])')];
  todo.forEach((c) => c.setAttribute('data-done', ''));
  const go = (c) => {
    const d = c.dataset, dpr = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth;
    if (w) { c.width = Math.round(w * dpr); c.height = Math.round(c.width / 3); }
    drawNoise(c, { seed: d.seed, word: d.word, year: d.year, topic: d.topic, bands: +d.bands || 2, density: +d.density || 1 });
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { io.unobserve(e.target); go(e.target); }
  }), { rootMargin: '200px' });
  document.fonts.ready.then(() => todo.forEach((c) => io.observe(c)));
}
