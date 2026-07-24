/* ══════════════════════════════════════════════════════════════════════
   Santo Domingo · Photoreal Timescape — interaction engine (vanilla JS).
   Shows per-era photoreal images from two models, with a model-vs-model wipe.
   Requires window.ERAS, window.META (data/eras.js). Images live at
   images/<model>/<eraId>.jpg  where model ∈ {nanobanana, flux}.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };
  var ERAS = Array.isArray(window.ERAS) ? window.ERAS : [];
  var META = window.META || {};
  if (!ERAS.length) { console.warn('Timescape: window.ERAS missing'); return; }

  var MODELS = { nanobanana: 'Nano Banana Pro', flux: 'FLUX 2' };
  var CONF = { high: 'Documented', moderate: 'Partly documented', low: 'Reconstructed' };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Bump IMG_VERSION whenever the images are regenerated — the query string busts the
  // browser/CDN cache (GitHub Pages serves images with a 10-minute max-age) so viewers
  // always get the current render instead of a stale cached one.
  var IMG_VERSION = '3';
  var imgPath = function (model, id) { return 'images/' + model + '/' + id + '.jpg?v=' + IMG_VERSION; };

  var el = {
    sceneA: $('scene-a'), sceneB: $('scene-b'), cmp: $('compare-layer'), divider: $('compare-divider'),
    year: $('year-readout'), era: $('era-readout'), narr: $('narration'),
    modelTag: $('model-tag'), modelTagText: $('model-tag-text'), modelTagDot: $('model-tag-dot'), modelTagB: $('model-tag-b'),
    scrubber: $('scrubber'), ticks: $('scrubber-ticks'), prev: $('btn-prev'), next: $('btn-next'), status: $('scrubber-status'),
    title: $('era-title'), years: $('era-years'), summary: $('era-summary'),
    badge: $('confidence-badge'), badgeLabel: $('confidence-label'), badgeReason: $('confidence-reason'),
    panels: $('panels'), sources: $('sources-list'), viewToggle: $('view-toggle'),
    sparkTrees: $('spark-trees'), sparkBuilt: $('spark-built'), sparkPop: $('spark-pop'), metricsNote: $('metrics-note'),
  };

  var state = { i: 0, view: 'nanobanana', pct: 50, frontIsA: true };
  var YEAR_MIN = ERAS[0].anchorYear, YEAR_MAX = ERAS[ERAS.length - 1].anchorYear;
  var baseModel = function () { return state.view === 'flux' ? 'flux' : 'nanobanana'; };

  /* preload every image so switching/wiping is instant */
  function preload() {
    Object.keys(MODELS).forEach(function (m) {
      ERAS.forEach(function (e) { var im = new Image(); im.src = imgPath(m, e.id); });
    });
  }

  function frontImg() { return state.frontIsA ? el.sceneA : el.sceneB; }
  function backImg() { return state.frontIsA ? el.sceneB : el.sceneA; }

  function showBase(id, animate) {
    var src = imgPath(baseModel(), id);
    var front = frontImg(), back = backImg();
    if (front.getAttribute('src') === src) return;
    if (!animate || reduce.matches || !front.getAttribute('src')) {
      front.src = src; front.classList.add('is-front'); back.classList.remove('is-front');
      return;
    }
    back.onload = function () {
      back.classList.add('is-front'); front.classList.remove('is-front');
      state.frontIsA = !state.frontIsA;
    };
    back.src = src;
  }

  function renderCompare(id) {
    var comparing = state.view === 'compare';
    el.cmp.hidden = !comparing; el.divider.hidden = !comparing;
    el.modelTagB.hidden = !comparing;
    if (comparing) {
      el.cmp.src = imgPath('flux', id);        // right side = FLUX
      el.modelTagText.textContent = 'Nano Banana Pro';
      if (el.modelTagDot) el.modelTagDot.className = 'dot dot-nb';
      updateClip();
    } else {
      el.cmp.removeAttribute('src');
      el.modelTagText.textContent = MODELS[baseModel()];
      if (el.modelTagDot) el.modelTagDot.className = 'dot ' + (baseModel() === 'flux' ? 'dot-fx' : 'dot-nb');
    }
  }
  function updateClip() {
    var p = clamp(state.pct, 0, 100);
    el.divider.style.left = p + '%';
    el.divider.setAttribute('aria-valuenow', String(Math.round(p)));
    el.cmp.style.clipPath = 'inset(0 0 0 ' + p + '%)';
  }

  /* ── master update ── */
  function setEra(i, opts) {
    opts = opts || {};
    i = clamp(i, 0, ERAS.length - 1);
    var changed = i !== state.i;
    state.i = i;
    var e = ERAS[i];
    showBase(e.id, changed && !opts.noAnim);
    renderCompare(e.id);
    if (el.year) el.year.textContent = e.anchorYear;
    if (el.era) el.era.textContent = e.label;
    if (el.scrubber && !opts.fromScrubber) el.scrubber.value = e.anchorYear;
    // narration
    if (el.narr) {
      el.narr.textContent = e.summary; el.narr.classList.remove('is-visible');
      void el.narr.offsetWidth; el.narr.classList.add('is-visible');
      clearTimeout(setEra._t); setEra._t = setTimeout(function () { el.narr.classList.remove('is-visible'); }, 5200);
    }
    // sidebar
    if (el.title) el.title.textContent = e.label;
    if (el.years) el.years.textContent = e.yearStart + ' – ' + e.yearEnd;
    if (el.summary) el.summary.textContent = e.summary;
    if (el.badge) {
      el.badge.setAttribute('data-level', e.confidence);
      el.badgeLabel.textContent = CONF[e.confidence] || e.confidence;
      el.badgeReason.textContent = e.confidenceReason || '';
    }
    // panels
    if (el.panels) {
      ['landscape', 'hydrology', 'built', 'people'].forEach(function (k) {
        var body = el.panels.querySelector('.panel[data-panel="' + k + '"] .panel-body');
        if (body) body.textContent = (e.panels && e.panels[k]) || '';
      });
    }
    // sources
    if (el.sources) {
      el.sources.innerHTML = '';
      (e.sources || []).forEach(function (s) {
        var li = document.createElement('li'); var a = document.createElement('a');
        a.href = s.url; a.textContent = s.title; a.target = '_blank'; a.rel = 'noopener';
        li.appendChild(a); el.sources.appendChild(li);
      });
    }
    // ticks + sparkline highlight
    if (el.ticks) Array.prototype.forEach.call(el.ticks.children, function (t, idx) {
      t.classList.toggle('is-active', idx === i);
    });
    updateSparkCurrent();
    if (el.status) el.status.textContent = e.label + ', ' + e.anchorYear;
    if (!opts.noHash) writeHash();
  }

  function nearest(year) {
    var best = 0, bd = Infinity;
    for (var k = 0; k < ERAS.length; k++) { var d = Math.abs(ERAS[k].anchorYear - year); if (d < bd) { bd = d; best = k; } }
    return best;
  }

  /* ── view toggle ── */
  function setView(v) {
    state.view = v;
    Array.prototype.forEach.call(el.viewToggle.children, function (b) {
      var on = b.getAttribute('data-view') === v;
      b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on));
    });
    showBase(ERAS[state.i].id, false);
    renderCompare(ERAS[state.i].id);
    writeHash();
  }

  /* ── sparklines ── */
  var sparkDots = {};
  function buildSpark(svg, metric) {
    if (!svg) return;
    var W = 320, H = 64, padX = 10, top = 8, bot = 10, n = ERAS.length;
    var vals = ERAS.map(function (e) { return clamp((e.metrics && e.metrics[metric]) || 0, 0, 100); });
    var pts = vals.map(function (v, k) {
      var x = n === 1 ? W / 2 : padX + k * (W - 2 * padX) / (n - 1);
      var y = top + (1 - v / 100) * (H - top - bot);
      return [x, y];
    });
    svg.querySelector('.spark-line').setAttribute('points', pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '));
    var g = svg.querySelector('.spark-dots'); g.innerHTML = ''; sparkDots[metric] = [];
    pts.forEach(function (p, k) {
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', p[0].toFixed(1)); c.setAttribute('cy', p[1].toFixed(1)); c.setAttribute('r', '2.5');
      var t = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      t.textContent = ERAS[k].label + ' (' + ERAS[k].anchorYear + '): ' + vals[k] + '/100';
      c.appendChild(t); g.appendChild(c); sparkDots[metric].push(c);
    });
  }
  function updateSparkCurrent() {
    ['treeCover', 'builtArea', 'population'].forEach(function (m) {
      (sparkDots[m] || []).forEach(function (c, k) {
        var on = k === state.i; c.classList.toggle('is-current', on); c.setAttribute('r', on ? '4' : '2.5');
      });
    });
  }

  /* ── compare divider drag ── */
  function wireDivider() {
    var frame = el.divider.parentElement, dragging = false;
    function toPct(clientX) { var r = frame.getBoundingClientRect(); return clamp((clientX - r.left) / r.width * 100, 0, 100); }
    el.divider.addEventListener('pointerdown', function (e) { dragging = true; el.divider.setPointerCapture(e.pointerId); e.preventDefault(); });
    el.divider.addEventListener('pointermove', function (e) { if (!dragging) return; state.pct = toPct(e.clientX); updateClip(); });
    el.divider.addEventListener('pointerup', function () { dragging = false; });
    el.divider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { state.pct = clamp(state.pct - 4, 0, 100); updateClip(); e.preventDefault(); }
      if (e.key === 'ArrowRight') { state.pct = clamp(state.pct + 4, 0, 100); updateClip(); e.preventDefault(); }
    });
    frame.addEventListener('click', function (e) {
      if (state.view !== 'compare' || e.target === el.divider || el.divider.contains(e.target)) return;
      state.pct = toPct(e.clientX); updateClip();
    });
  }

  /* ── deep link ── */
  function writeHash() {
    var h = '#era=' + ERAS[state.i].id + (state.view !== 'nanobanana' ? '&view=' + state.view : '');
    if (location.hash !== h) history.replaceState(null, '', h);
  }
  function readHash() {
    var m = /era=([a-z0-9-]+)/i.exec(location.hash); var v = /view=(nanobanana|flux|compare)/i.exec(location.hash);
    if (v) state.view = v[1];
    if (m) { var idx = ERAS.findIndex(function (e) { return e.id === m[1]; }); if (idx >= 0) state.i = idx; }
  }

  /* ── build ticks ── */
  function buildTicks() {
    el.ticks.innerHTML = '';
    ERAS.forEach(function (e, idx) {
      var pct = (e.anchorYear - YEAR_MIN) / (YEAR_MAX - YEAR_MIN) * 100;
      var b = document.createElement('button');
      b.className = 'tick'; b.style.left = pct + '%'; b.setAttribute('data-era', e.id);
      b.innerHTML = '<span>' + e.anchorYear + '</span>';
      b.addEventListener('click', function () { setEra(idx); });
      el.ticks.appendChild(b);
    });
  }

  function init() {
    if (el.metricsNote && META.metricsNote) el.metricsNote.textContent = META.metricsNote;
    buildTicks();
    buildSpark(el.sparkTrees, 'treeCover'); buildSpark(el.sparkBuilt, 'builtArea'); buildSpark(el.sparkPop, 'population');
    preload();
    // controls
    el.scrubber.min = YEAR_MIN; el.scrubber.max = YEAR_MAX; el.scrubber.value = YEAR_MIN;
    el.scrubber.addEventListener('input', function () { setEra(nearest(parseInt(el.scrubber.value, 10)), { fromScrubber: true }); });
    el.scrubber.addEventListener('change', function () { el.scrubber.value = ERAS[state.i].anchorYear; });
    el.prev.addEventListener('click', function () { setEra(state.i - 1); });
    el.next.addEventListener('click', function () { setEra(state.i + 1); });
    document.addEventListener('keydown', function (e) {
      if (e.target.tagName === 'INPUT' || e.target === el.divider) return;
      if (e.key === 'ArrowLeft') { setEra(state.i - 1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setEra(state.i + 1); e.preventDefault(); }
    });
    Array.prototype.forEach.call(el.viewToggle.children, function (b) {
      b.addEventListener('click', function () { setView(b.getAttribute('data-view')); });
    });
    wireDivider();
    window.addEventListener('hashchange', function () { readHash(); setView(state.view); setEra(state.i, { noHash: true }); });
    // first paint
    readHash();
    el.scrubber.value = ERAS[state.i].anchorYear;
    setView(state.view);
    setEra(state.i, { noAnim: true });
  }
  init();
})();
