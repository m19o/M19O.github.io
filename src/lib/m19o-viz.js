/*
 * m19o-viz: the diagram kit for m19o.github.io
 *
 * Every diagram is a <figure class="vz"> with its data in a JSON <script> inside it.
 * In posts, write {% include viz.html post="<data file>" id="<diagram>" %} and keep the
 * data in _data/viz/<data file>.yml. See PUBLISHING.md for every type and field.
 *
 * Types: sequence, chain, pipeline, tree, matrix, bars, curve, bytes, glance.
 * No dependencies. Follows Chirpy's light and dark modes through CSS variables.
 */
(function () {
  'use strict';

  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Inline `code` and **bold** inside data strings. Everything else is escaped text.
  function rich(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function btn(label, cls, attrs) {
    var b = el('button', cls, label);
    b.type = 'button';
    for (var k in attrs || {}) b.setAttribute(k, attrs[k]);
    return b;
  }
  function tone(t) {
    return t === 'bad' || t === 'attack' ? 'bad' : t === 'ok' || t === 'fix' ? 'ok' : t === 'warn' ? 'warn' : 'acc';
  }
  function onVisible(node, cb) {
    if (!('IntersectionObserver' in window)) return cb(true);
    var io = new IntersectionObserver(function (es) { cb(es[0].isIntersecting); }, { threshold: 0.35 });
    io.observe(node);
  }

  /* A step-through controller shared by the types that play: Back, Next, Play. */
  function stepper(host, count, render, opts) {
    opts = opts || {};
    var i = 0, timer = null, touched = false;
    var bar = el('div', 'vz-ctl');
    var back = btn('Back', 'vz-b', { 'aria-label': 'Previous step' });
    var next = btn('Next', 'vz-b vz-b-main', { 'aria-label': 'Next step' });
    var play = btn(RM ? 'Play' : 'Play', 'vz-b', { 'aria-label': 'Play the steps' });
    var pos = el('span', 'vz-pos');
    bar.append(back, next, play, pos);
    host.appendChild(bar);
    function go(n) {
      i = Math.max(0, Math.min(count() - 1, n));
      render(i);
      pos.textContent = (opts.word || 'Step') + ' ' + (i + 1) + ' of ' + count();
      back.disabled = i === 0;
      next.textContent = i === count() - 1 ? (opts.endLabel || 'Start over') : 'Next';
    }
    function stop() { clearInterval(timer); timer = null; play.textContent = 'Play'; }
    function tick() {
      if (i < count() - 1) go(i + 1);
      else if (opts.onEnd && opts.onEnd()) go(0);
      else stop();
    }
    function start() { stop(); timer = setInterval(tick, opts.speed || 2600); play.textContent = 'Pause'; }
    back.onclick = function () { touched = true; stop(); go(i - 1); };
    next.onclick = function () {
      touched = true; stop();
      if (i === count() - 1) { if (!(opts.onEnd && opts.onEnd())) go(0); else go(0); } else go(i + 1);
    };
    play.onclick = function () { touched = true; timer ? stop() : start(); };
    if (opts.autoplay !== false && !RM) {
      onVisible(host, function (v) { if (v && !touched && !timer) start(); if (!v && timer && !touched) stop(); });
    }
    return { go: go, stop: stop, get: function () { return i; } };
  }

  /* ---------- sequence: lanes and messages, with modes (attack, fix, designs) ---------- */
  function sequence(fig, d) {
    var modes = d.modes || [{ name: 'Flow', steps: d.steps || [] }];
    var m = 0;
    var wrap = el('div', 'vz-seq');
    var tabs = null;
    if (modes.length > 1) {
      tabs = el('div', 'vz-tabs');
      tabs.setAttribute('role', 'tablist');
      modes.forEach(function (md, k) {
        var b = btn(esc(md.name), 'vz-tab vz-t-' + tone(md.tone), { role: 'tab', 'aria-selected': String(k === 0) });
        b.onclick = function () { m = k; sync(); ctl.stop(); ctl.go(0); };
        tabs.appendChild(b);
      });
      fig.appendChild(tabs);
    }
    var stage = el('div', 'vz-scroll');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'vz-svg');
    svg.setAttribute('role', 'img');
    stage.appendChild(svg);
    var side = el('div', 'vz-side');
    var no = el('p', 'vz-no'), h = el('p', 'vz-h'), x = el('p', 'vz-x');
    x.setAttribute('aria-live', 'polite');
    side.append(no, h, x);
    wrap.append(stage, side);
    fig.appendChild(wrap);
    function sync() {
      if (!tabs) return;
      [].forEach.call(tabs.children, function (b, k) { b.setAttribute('aria-selected', String(k === m)); });
    }
    function draw(cur) {
      var lanes = d.lanes, st = modes[m].steps, n = lanes.length;
      var W = Math.max(600, stage.clientWidth || 700), pad = Math.min(96, W / (n * 2)), top = 16, hh = 40, gap = 54;
      var H = top + hh + 26 + st.length * gap + 10;
      var X = function (k) { return pad + (k * (W - 2 * pad)) / (n - 1); };
      var bw = Math.min(150, (W - 2 * pad) / (n - 1) - 12);
      var s = '<defs>' + ['acc', 'bad', 'ok', 'dim'].map(function (k) {
        return '<marker id="vzh-' + k + '-' + fig.dataset.uid + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="vz-f-' + k + '"/></marker>';
      }).join('') + '</defs>';
      lanes.forEach(function (l, k) {
        var x0 = X(k), kind = l.kind || 'system';
        s += '<line x1="' + x0 + '" y1="' + (top + hh) + '" x2="' + x0 + '" y2="' + (H - 6) + '" class="vz-life"/>';
        s += '<rect x="' + (x0 - bw / 2) + '" y="' + top + '" width="' + bw + '" height="' + hh + '" rx="2" class="vz-lane vz-lane-' + kind + '"/>';
        s += '<text x="' + x0 + '" y="' + (top + hh / 2 + 4.5) + '" text-anchor="middle" class="vz-lane-t vz-lane-t-' + kind + '">' + esc(l.name) + '</text>';
      });
      st.forEach(function (q, i) {
        var y = top + hh + 30 + i * gap, a = X(q.from), b = X(q.to);
        var state = i < cur ? 'past' : i === cur ? 'now' : 'next';
        var k = state === 'next' ? 'dim' : q.tone === 'bad' ? 'bad' : q.tone === 'ok' ? 'ok' : state === 'now' ? 'acc' : 'dim';
        var cls = 'vz-msg vz-' + state + ' vz-s-' + k;
        var mk = 'url(#vzh-' + k + '-' + fig.dataset.uid + ')';
        var self = q.from === q.to, right = q.from < n - 1;
        var path = self
          ? 'M' + a + ' ' + (y - 10) + ' H' + (right ? a + 44 : a - 44) + ' V' + (y + 10) + ' H' + (right ? a + 6 : a - 6)
          : 'M' + a + ' ' + y + ' H' + (b + (b > a ? -5 : 5));
        s += '<path d="' + path + '" class="' + cls + '" marker-end="' + mk + '"/>';
        if (state === 'now' && !self && !RM) {
          for (var dd = 0; dd < 4; dd++) {
            s += '<circle r="' + (dd % 2 ? 2.2 : 3.2) + '" class="vz-f-' + k + '"><animateMotion dur="1.2s" begin="' + (dd * 0.3).toFixed(2) + 's" repeatCount="indefinite" path="M' + a + ' ' + y + ' H' + (b + (b > a ? -7 : 7)) + '"/></circle>';
          }
        }
        var lab = q.label || '', tw = lab.length * 6.9 / 2;
        var lx = self ? (right ? a + 52 : a - 52) : Math.min(Math.max((a + b) / 2, tw + 6), W - tw - 6);
        var anchor = self ? (right ? 'start' : 'end') : 'middle';
        s += '<text x="' + lx + '" y="' + (self ? y + 4 : y - 9) + '" text-anchor="' + anchor + '" class="vz-lab vz-lab-' + state + '">' + esc(lab) + '</text>';
        if (q.note && state !== 'next') {
          var nw = q.note.length * 6.6 + 18, nx = Math.min(Math.max(b - nw / 2, 4), W - nw - 4), ny = self ? y + 16 : y + 8;
          s += '<rect x="' + nx + '" y="' + ny + '" width="' + nw + '" height="20" rx="10" class="vz-pill vz-pill-' + (q.tone === 'ok' ? 'ok' : 'bad') + '"/>';
          s += '<text x="' + (nx + nw / 2) + '" y="' + (ny + 14) + '" text-anchor="middle" class="vz-pill-t">' + esc(q.note) + '</text>';
        }
      });
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);
      svg.setAttribute('aria-label', (d.title || 'Sequence diagram') + ', ' + modes[m].name + ', step ' + (cur + 1) + ' of ' + st.length);
      svg.innerHTML = s;
      var q = st[cur];
      no.textContent = modes[m].name + ', step ' + (cur + 1) + ' of ' + st.length;
      h.textContent = q.title || q.label;
      h.className = 'vz-h vz-c-' + (q.tone === 'bad' ? 'bad' : q.tone === 'ok' ? 'ok' : 'ink');
      x.innerHTML = rich(q.text || '');
      // keep the current message in view when the diagram scrolls sideways
      if (stage.scrollWidth > stage.clientWidth) stage.scrollLeft = ((a2(q) / W) * stage.scrollWidth) - stage.clientWidth / 2;
      function a2(q) { return (X(q.from) + X(q.to)) / 2; }
    }
    var ctl = stepper(side, function () { return modes[m].steps.length; }, draw, {
      endLabel: m < modes.length - 1 ? 'Next view' : 'Start over',
      onEnd: function () { if (modes.length > 1) { m = (m + 1) % modes.length; sync(); return true; } return false; },
    });
    ctl.go(0);
    if ('ResizeObserver' in window) new ResizeObserver(function () { draw(ctl.get()); }).observe(stage);
  }

  /* ---------- chain: ordered stages, click or play through them ---------- */
  function chain(fig, d) {
    var steps = d.steps;
    var track = el('ol', 'vz-chain' + (d.compact ? ' vz-chain-compact' : ''));
    var detail = el('div', 'vz-detail');
    detail.setAttribute('aria-live', 'polite');
    steps.forEach(function (s, i) {
      var li = el('li', 'vz-node vz-n-' + tone(s.tone));
      var b = btn('<span class="vz-dot" aria-hidden="true"></span><span class="vz-nt">' + rich(s.title) + '</span>' + (s.sub ? '<span class="vz-ns">' + rich(s.sub) + '</span>' : ''), 'vz-nb', { 'aria-pressed': 'false' });
      b.onclick = function () { ctl.stop(); ctl.go(i); };
      li.appendChild(b);
      track.appendChild(li);
    });
    fig.append(track, detail);
    function render(i) {
      [].forEach.call(track.children, function (li, k) {
        li.classList.toggle('vz-on', k === i);
        li.classList.toggle('vz-done', k < i);
        li.firstChild.setAttribute('aria-pressed', String(k === i));
      });
      var s = steps[i];
      detail.innerHTML = '<p class="vz-h vz-c-' + (s.tone === 'bad' || s.tone === 'attack' ? 'bad' : s.tone === 'ok' || s.tone === 'fix' ? 'ok' : 'ink') + '">' + rich(s.title) + '</p>' +
        (s.text ? '<p class="vz-x">' + rich(s.text) + '</p>' : '') +
        (s.code ? '<pre class="vz-code"><code>' + esc(s.code) + '</code></pre>' : '');
    }
    var ctl = stepper(fig, function () { return steps.length; }, render, { word: d.word || 'Stage', speed: 3200 });
    ctl.go(0);
  }

  /* ---------- pipeline: a request walks through gates; pick a scenario ---------- */
  function pipeline(fig, d) {
    var sc = 0;
    var tabs = el('div', 'vz-tabs');
    tabs.setAttribute('role', 'tablist');
    d.scenarios.forEach(function (s, k) {
      var b = btn(esc(s.name), 'vz-tab vz-t-' + tone(s.tone), { role: 'tab', 'aria-selected': String(k === 0) });
      b.onclick = function () { sc = k; run(); };
      tabs.appendChild(b);
    });
    var input = el('div', 'vz-input');
    var lane = el('ol', 'vz-pipe');
    d.stages.forEach(function (st) {
      var li = el('li', 'vz-gate');
      li.innerHTML = '<span class="vz-gn">' + rich(st.name) + '</span>' + (st.sub ? '<span class="vz-gs">' + rich(st.sub) + '</span>' : '') + '<span class="vz-gr"></span>';
      lane.appendChild(li);
    });
    var out = el('div', 'vz-out');
    out.setAttribute('aria-live', 'polite');
    fig.append(tabs, input, lane, out);
    var timers = [];
    function run() {
      timers.forEach(clearTimeout); timers = [];
      [].forEach.call(tabs.children, function (b, k) { b.setAttribute('aria-selected', String(k === sc)); });
      var s = d.scenarios[sc];
      input.innerHTML = s.input ? '<span class="vz-il">' + esc(d.inputLabel || 'Input') + '</span><span class="vz-iv">' + rich(s.input) + '</span>' : '';
      out.className = 'vz-out'; out.innerHTML = '';
      var gates = lane.children;
      [].forEach.call(gates, function (g) { g.className = 'vz-gate'; g.querySelector('.vz-gr').innerHTML = ''; });
      var stopAt = -1;
      s.path.forEach(function (p, k) { if (stopAt < 0 && p && p.result === 'block') stopAt = k; });
      s.path.forEach(function (p, k) {
        timers.push(setTimeout(function () {
          var g = gates[k];
          if (!p || (stopAt >= 0 && k > stopAt)) { g.classList.add('vz-g-skip'); return; }
          g.classList.add('vz-g-' + (p.result || 'pass'));
          g.querySelector('.vz-gr').innerHTML = '<span class="vz-gi" aria-hidden="true"></span>' + rich(p.note || (p.result === 'block' ? 'Blocked' : p.result === 'skip' ? 'Not reached' : 'Passed'));
        }, RM ? 0 : 420 * k));
      });
      timers.push(setTimeout(function () {
        out.className = 'vz-out vz-o-' + tone(s.outcome.tone);
        out.innerHTML = '<p class="vz-h">' + rich(s.outcome.title) + '</p>' + (s.outcome.text ? '<p class="vz-x">' + rich(s.outcome.text) + '</p>' : '');
      }, RM ? 0 : 420 * s.path.length));
    }
    run();
  }

  /* ---------- tree: a hierarchy to explore, with a detail panel ---------- */
  function tree(fig, d) {
    var box = el('div', 'vz-treebox');
    var list = el('div', 'vz-tree');
    list.setAttribute('role', 'tree');
    var panel = el('div', 'vz-detail vz-tree-detail');
    panel.setAttribute('aria-live', 'polite');
    var all = [];
    function add(node, depth, parentUl) {
      var li = el('div', 'vz-ti');
      li.style.setProperty('--d', depth);
      var b = btn('<span class="vz-tdot vz-n-' + tone(node.tone) + '" aria-hidden="true"></span>' + rich(node.name) + (node.tag ? '<span class="vz-ttag">' + esc(node.tag) + '</span>' : ''), 'vz-tb', { role: 'treeitem', 'aria-selected': 'false' });
      b.onclick = function () { show(node, b); };
      li.appendChild(b);
      parentUl.appendChild(li);
      all.push(b);
      (node.children || []).forEach(function (c) { add(c, depth + 1, parentUl); });
    }
    (d.nodes || [d.root]).forEach(function (n) { add(n, 0, list); });
    function show(node, b) {
      all.forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      panel.innerHTML = '<p class="vz-h">' + rich(node.name) + '</p>' + (node.text ? '<p class="vz-x">' + rich(node.text) + '</p>' : '') +
        (node.code ? '<pre class="vz-code"><code>' + esc(node.code) + '</code></pre>' : '') +
        (node.items ? '<ul class="vz-ul">' + node.items.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</ul>' : '');
    }
    box.append(list, panel);
    fig.appendChild(box);
    var first = d.start != null ? d.start : 0;
    var flat = [];
    (function walk(ns) { ns.forEach(function (n) { flat.push(n); walk(n.children || []); }); })(d.nodes || [d.root]);
    show(flat[first], all[first]);
  }

  /* ---------- matrix: a comparison table with yes / no / partial marks ---------- */
  function matrix(fig, d) {
    var mark = function (v) {
      if (v === true || v === 'yes') return '<span class="vz-m vz-m-yes" role="img" aria-label="Yes">✓</span>';
      if (v === false || v === 'no') return '<span class="vz-m vz-m-no" role="img" aria-label="No">✕</span>';
      if (v === 'partial') return '<span class="vz-m vz-m-part" role="img" aria-label="Partly"></span>';
      return rich(v);
    };
    var t = '<div class="vz-tablewrap"><table class="vz-table"><thead><tr>' + d.columns.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      d.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i === 0 ? '<th scope="row">' + rich(c) + '</th>' : '<td>' + mark(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div>';
    fig.insertAdjacentHTML('beforeend', t);
  }

  /* ---------- bars: values against a threshold ---------- */
  function bars(fig, d) {
    var max = d.max || 1;
    var html = '<div class="vz-bars">';
    d.items.forEach(function (it) {
      var w = Math.max(0.6, (it.value / max) * 100);
      html += '<div class="vz-bar"><div class="vz-bl">' + rich(it.label) + '</div><div class="vz-bt"><span class="vz-bf vz-bf-' + tone(it.tone) + '" style="--w:' + w + '%"></span>' +
        (d.threshold ? '<span class="vz-thr" style="left:' + (d.threshold.value / max) * 100 + '%"></span>' : '') +
        '</div><div class="vz-bv">' + esc(it.display || it.value) + '</div>' + (it.note ? '<div class="vz-bn">' + rich(it.note) + '</div>' : '') + '</div>';
    });
    if (d.threshold) html += '<p class="vz-thr-l"><span class="vz-thr-k" aria-hidden="true"></span>' + rich(d.threshold.label) + '</p>';
    html += '</div>';
    fig.insertAdjacentHTML('beforeend', html);
    var b = fig.querySelector('.vz-bars');
    if (RM) b.classList.add('vz-in'); else onVisible(b, function (v) { if (v) b.classList.add('vz-in'); });
  }

  /* ---------- curve: a journey drawn as a line, points to click ---------- */
  function curve(fig, d) {
    var box = el('div', 'vz-curvebox');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'vz-curve');
    svg.setAttribute('viewBox', '0 0 640 300');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', d.title || 'Curve');
    var P = d.points.map(function (p) { return [50 + p.x * 560, 250 - p.y * 210]; });
    var path = 'M' + P[0][0] + ' ' + P[0][1];
    for (var i = 1; i < P.length; i++) {
      var a = P[i - 1], b = P[i], cx = (a[0] + b[0]) / 2;
      path += ' C' + cx + ' ' + a[1] + ' ' + cx + ' ' + b[1] + ' ' + b[0] + ' ' + b[1];
    }
    var s = '<line x1="50" y1="250" x2="620" y2="250" class="vz-axis"/><line x1="50" y1="250" x2="50" y2="24" class="vz-axis"/>' +
      '<text x="620" y="272" text-anchor="end" class="vz-ax-t">' + esc(d.axes.x) + '</text>' +
      '<text x="58" y="30" class="vz-ax-t">' + esc(d.axes.y) + '</text>' +
      '<path d="' + path + '" class="vz-cpath" pathLength="1"/>';
    P.forEach(function (p, k) {
      s += '<g class="vz-cpt" data-k="' + k + '" tabindex="0" role="button" aria-label="' + esc(d.points[k].label) + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" class="vz-chit"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" class="vz-cdot"/>' +
        '<text x="' + p[0] + '" y="' + (p[1] - 16) + '" text-anchor="middle" class="vz-clab">' + esc(d.points[k].label) + '</text></g>';
    });
    svg.innerHTML = s;
    var panel = el('div', 'vz-detail');
    panel.setAttribute('aria-live', 'polite');
    box.append(svg, panel);
    fig.appendChild(box);
    function show(k) {
      [].forEach.call(svg.querySelectorAll('.vz-cpt'), function (g) { g.classList.toggle('vz-on', +g.dataset.k === k); });
      panel.innerHTML = '<p class="vz-h">' + rich(d.points[k].label) + '</p><p class="vz-x">' + rich(d.points[k].text || '') + '</p>';
    }
    [].forEach.call(svg.querySelectorAll('.vz-cpt'), function (g) {
      g.onclick = function () { show(+g.dataset.k); };
      g.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(+g.dataset.k); } };
    });
    show(d.start || 0);
    if (RM) box.classList.add('vz-in'); else onVisible(box, function (v) { if (v) box.classList.add('vz-in'); });
  }

  /* ---------- bytes: numbers decoded into text, one cell at a time ---------- */
  function bytes(fig, d) {
    var text = d.text || '';
    var codes = d.codes || text.split('').map(function (c) { return c.charCodeAt(0); });
    var grid = el('div', 'vz-bytes');
    codes.forEach(function (c) {
      var cell = el('span', 'vz-byte', '<span class="vz-bc">' + c + '</span><span class="vz-bch">' + esc(String.fromCharCode(c)) + '</span>');
      grid.appendChild(cell);
    });
    var outp = el('p', 'vz-decoded', '&nbsp;');
    outp.setAttribute('aria-live', 'polite');
    fig.append(grid, outp);
    var bar = el('div', 'vz-ctl');
    var go = btn('Decode', 'vz-b vz-b-main'), reset = btn('Reset', 'vz-b');
    bar.append(go, reset);
    fig.appendChild(bar);
    var t = null, n = 0;
    function step() {
      if (n >= codes.length) { clearInterval(t); t = null; return; }
      grid.children[n].classList.add('vz-on');
      n++;
      outp.textContent = codes.slice(0, n).map(function (c) { return String.fromCharCode(c); }).join('');
    }
    function all() { while (n < codes.length) step(); }
    go.onclick = function () { if (t) return; if (RM) return all(); t = setInterval(step, 70); };
    reset.onclick = function () { clearInterval(t); t = null; n = 0; [].forEach.call(grid.children, function (c) { c.classList.remove('vz-on'); }); outp.innerHTML = '&nbsp;'; };
  }

  /* ---------- glance: the facts of a finding, at the top of a post ---------- */
  function glance(fig, d) {
    var html = '<dl class="vz-glance">' + d.items.map(function (it) {
      return '<div><dt>' + esc(it.k) + '</dt><dd' + (it.tone ? ' class="vz-c-' + tone(it.tone) + '"' : '') + '>' + rich(it.v) + '</dd></div>';
    }).join('') + '</dl>';
    fig.insertAdjacentHTML('beforeend', html);
  }

  var TYPES = { sequence: sequence, chain: chain, pipeline: pipeline, tree: tree, matrix: matrix, bars: bars, curve: curve, bytes: bytes, glance: glance };
  var uid = 0;

  function mount(fig) {
    if (fig.dataset.ready) return;
    var src = fig.querySelector('script[type="application/json"]');
    if (!src) return;
    var d;
    try { d = JSON.parse(src.textContent); } catch (e) { return; }
    if (!d || !TYPES[d.type]) return;
    fig.dataset.ready = '1';
    fig.dataset.uid = String(++uid);
    fig.classList.add('vzt-' + d.type);
    var cap = fig.querySelector('figcaption');
    if (d.title) {
      var head = el('div', 'vz-head');
      head.innerHTML = '<p class="vz-title">' + rich(d.title) + '</p>' + (d.kind ? '<span class="vz-kind">' + esc(d.kind) + '</span>' : '');
      fig.insertBefore(head, fig.firstChild);
    }
    try { TYPES[d.type](fig, d); } catch (e) { if (window.console) console.error('m19o-viz', e); }
    if (cap) fig.appendChild(cap);
    var nojs = fig.querySelector('.vz-nojs');
    if (nojs) nojs.remove();
  }

  function init() { [].forEach.call(document.querySelectorAll('figure.vz'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.m19oViz = { mount: mount, init: init };
})();
