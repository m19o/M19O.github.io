// m19o board pictures: every post drawn as a small circuit board, in the style of the
// "The board" homepage direction. The master copy is code/board.js in the m19o design system.
//
// The post's word and year are printed on the main chip. One trace leaves the chip for each
// pair of sections, longer posts carry more small parts, and the solder mask colour comes
// from the topic. Seeded by the post's slug, so a post always draws the same board.

/** Solder mask colours by topic: mask, trace, dot texture. */
export const MASKS = {
  'AI security': { mask: '#0a4a32', mask2: '#08402b', trace: '#2f9a68', dot: 'rgba(120,220,170,.10)' },
  'Active Directory': { mask: '#0c2d58', mask2: '#0a274c', trace: '#3f7dc8', dot: 'rgba(140,190,255,.10)' },
  Research: { mask: '#5a1616', mask2: '#4d1212', trace: '#c04a3f', dot: 'rgba(255,170,150,.09)' },
  CTF: { mask: '#3b1757', mask2: '#33134c', trace: '#9257c6', dot: 'rgba(210,170,255,.10)' },
  HackTheBox: { mask: '#14161b', mask2: '#101216', trace: '#4b5260', dot: 'rgba(200,210,230,.08)' },
};
const GOLD = '#e0ae4a', GOLD2 = '#f3cf6b', SILK = 'rgba(238,240,248,.88)', CHIP = '#18191d';

export function rng(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * Draw a post's board into a canvas.
 * @param {HTMLCanvasElement} cv
 * @param {{seed?: string, word?: string, year?: string, topic?: string, bands?: number, density?: number}} o
 */
export function drawBoard(cv, o = {}) {
  const W = cv.width, H = cv.height, r = rng(o.seed || 'm19o');
  const C = MASKS[o.topic || ''] || MASKS['AI security'];
  const u = H / 118;                                    // one unit: boards are drawn close up
  const ctx = cv.getContext('2d');
  const traces = Math.max(1, Math.min(6, o.bands || 2));
  const parts = Math.round(2 + (o.density || 1) * 4);
  const ref = 'U' + (1 + Math.floor(r() * 9));
  const sans = (wt, px) => `${wt} ${px}px "Schibsted Grotesk", system-ui, sans-serif`;

  // Board: mask with a faint gradient and the dot texture
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, C.mask); g.addColorStop(1, C.mask2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.dot;
  const step = 5 * u;
  for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) ctx.fillRect(x, y, 0.9 * u, 0.9 * u);

  // Main chip: the post's word and year
  const label = `${o.word || 'M19O'} ${o.year || ''}`.trim();
  let fs = 13 * u;
  ctx.font = sans(700, fs);
  let lw = ctx.measureText(label).width;
  const maxLabel = W * 0.42;
  if (lw > maxLabel) { fs *= maxLabel / lw; ctx.font = sans(700, fs); lw = maxLabel; }
  const cw = Math.max(lw + 34 * u, W * 0.3), ch = 34 * u;
  const cx = W * (0.55 + r() * 0.08) - cw / 2, cy = H * 0.5 - ch / 2;
  const pins = Math.max(6, Math.min(14, Math.round(cw / (11 * u))));
  const pinX = (i) => cx + (cw * (i + 0.5)) / pins;

  // Traces
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const tw = 2.4 * u;
  const path = (pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
  ctx.strokeStyle = C.trace; ctx.lineWidth = tw;
  const ends = [];

  // Left: a trunk from the chip that splits at 45 degrees, one branch per pair of sections
  const ly = cy + ch / 2, split = cx - (26 + r() * 30) * u;
  const spread = Math.min(H * 0.36, (traces - 1) * 17 * u);
  for (let i = 0; i < traces; i++) {
    const ty = traces === 1 ? ly : ly - spread + (2 * spread * i) / (traces - 1);
    const dx = Math.abs(ty - ly);
    const endX = 10 * u + r() * W * 0.22;
    path([[cx, ly], [split, ly], [split - dx, ty], [endX, ty]]);
    ends.push([endX, ty]);
  }
  // Top: one pin climbs and turns toward an edge, ending in a test point
  const tp = 1 + Math.floor(r() * (pins - 2)), tpx = pinX(tp), topY = 16 * u + r() * 10 * u;
  const toRight = W - (cx + cw) > 70 * u || r() < 0.2;
  const tpEnd = toRight ? W - 40 * u - r() * 40 * u : cx - 20 * u - r() * 60 * u;
  path([[tpx, cy], [tpx, topY + 14 * u], [tpx + (toRight ? 14 : -14) * u, topY], [tpEnd, topY]]);
  // Right: one or two traces to the edge or a header
  const rightN = 1 + Math.floor(r() * 2), header = r() < 0.55 && W - (cx + cw) > 110 * u;
  let hx = 0, hy = 0;
  for (let i = 0; i < rightN; i++) {
    const sy = cy + ch * (0.3 + 0.4 * i), ty = sy + (r() - 0.5) * 40 * u, bx = cx + cw + (14 + r() * 20) * u;
    if (header && i === 0) {
      hy = Math.max(26 * u, Math.min(H - 40 * u, ty)); hx = W - 66 * u;
      path([[cx + cw, sy], [bx, sy], [bx + Math.abs(hy - sy), hy], [hx, hy]]);
    } else path([[cx + cw, sy], [bx, sy], [bx + Math.abs(ty - sy), ty], [W + 4, ty]]);
  }
  // Bottom: a pin drops to the via row
  const bp = 1 + Math.floor(r() * (pins - 2)), bpx = pinX(bp), viaY = H - 12 * u;
  path([[bpx, cy + ch], [bpx, viaY - 10 * u], [bpx - 10 * u, viaY]]);

  // Small parts at some trace ends: resistors and capacitors, with silkscreen names
  const pad = (x, y, w, h) => { ctx.fillStyle = GOLD; ctx.fillRect(x, y, w, h); };
  const silk = (t, x, y, px = 7.5, align = 'left') => { ctx.font = sans(500, px * u); ctx.fillStyle = SILK; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(t, x, y); };
  let nR = 1, nC = 1;
  const via = (x, y) => { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y, 3.4 * u, 0, 7); ctx.fill(); ctx.fillStyle = C.mask2; ctx.beginPath(); ctx.arc(x, y, 1.4 * u, 0, 7); ctx.fill(); };
  ends.forEach(([x, y], i) => {
    if (i >= parts || r() < 0.25) { via(x, y); return; }
    const isR = r() < 0.6, w = (isR ? 15 : 11) * u, h = 6.5 * u, px0 = Math.max(4 * u, x - w - 2 * u);
    ctx.fillStyle = isR ? '#1e1f24' : '#b49a72';
    ctx.fillRect(px0, y - h / 2, w, h);
    pad(px0 - 2 * u, y - h / 2, 3.2 * u, h); pad(px0 + w - 1.2 * u, y - h / 2, 3.2 * u, h);
    silk(isR ? `R${nR++}` : `C${nC++}`, px0, y - h / 2 - 2.5 * u, 6.5);
  });

  // Header J1: gold square pads in a silkscreen outline
  if (header) {
    const n = 4, pw = 5.2 * u, gap = 9 * u, bw = n * gap + 6 * u, bh = 14 * u, bx = hx, by = hy - bh / 2;
    ctx.strokeStyle = SILK; ctx.lineWidth = 1.1 * u; ctx.strokeRect(bx, by, bw, bh);
    for (let i = 0; i < n; i++) { const px = bx + 3 * u + gap * i + (gap - pw) / 2; ctx.fillStyle = GOLD; ctx.fillRect(px, hy - pw / 2, pw, pw); ctx.fillStyle = C.mask2; ctx.beginPath(); ctx.arc(px + pw / 2, hy, 1.2 * u, 0, 7); ctx.fill(); }
    silk('J1', bx, by - 3 * u, 7);
  }
  // Test point and its name
  ctx.strokeStyle = GOLD2; ctx.lineWidth = 2 * u;
  const tpX = tpEnd + (toRight ? 6 : -6) * u;
  ctx.beginPath(); ctx.arc(tpX, topY, 5.5 * u, 0, 7); ctx.stroke();
  silk('TP1', tpX, topY - 9 * u, 7, 'center');

  // Via row along the bottom edge
  ctx.fillStyle = GOLD;
  for (let x = 14 * u; x < W - 8 * u; x += 18 * u) { ctx.beginPath(); ctx.arc(x, viaY, 2.2 * u, 0, 7); ctx.fill(); }

  // The chip: body, gold pins, pin-1 dot, marking and reference
  for (let i = 0; i < pins; i++) {
    const x = pinX(i) - 1.8 * u;
    pad(x, cy - 4.5 * u, 3.6 * u, 4.5 * u);
    pad(x, cy + ch, 3.6 * u, 4.5 * u);
  }
  ctx.fillStyle = CHIP; ctx.fillRect(cx, cy, cw, ch);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(cx, cy, cw, 1 * u);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(cx + 6 * u, cy + 6 * u, 1.8 * u, 0, 7); ctx.fill();
  ctx.font = sans(700, fs); ctx.fillStyle = '#eceef6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, cx + cw / 2, cy + ch / 2 + 0.5 * u);
  silk(ref, cx, cy - 8 * u, 8);

}

/** Draw every canvas matching `selector` when it scrolls near, after fonts load. Reads data-* attributes. */
export function drawAll(selector = 'canvas[data-board]') {
  const todo = [...document.querySelectorAll(selector + ':not([data-done])')];
  todo.forEach((c) => c.setAttribute('data-done', ''));
  const go = (c) => {
    const d = c.dataset, dpr = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth;
    if (w) { c.width = Math.round(w * dpr); c.height = Math.round(c.width / 3); }
    drawBoard(c, { seed: d.seed, word: d.word, year: d.year, topic: d.topic, bands: +d.bands || 2, density: +d.density || 1 });
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { io.unobserve(e.target); go(e.target); }
  }), { rootMargin: '200px' });
  document.fonts.ready.then(() => todo.forEach((c) => io.observe(c)));
}
