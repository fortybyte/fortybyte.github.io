'use strict';
// Presenter-driven talk engine.
// A slide owns a sequence of beats. Each beat sets parameters; numeric parameters
// animate from the state currently on screen, so an interrupted move continues
// from where it stopped. Elements carry data-b / data-e to appear on beat b and
// leave on beat e.
const TALK = (() => {
  const W = 1600, H = 900;
  const slides = [], modules = [];
  let flat = [], idx = 0, cur = {}, slideOn = -1, tweenRaf = 0, demoRaf = 0, demoOn = false;
  let presenter = null, clockStart = null;
  const $ = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = () => $('stage');
  const g = () => $('cv').getContext('2d');

  // ---------- registration ----------
  function module(title) { modules.push({ title, slides: [] }); }
  function add(spec) {
    spec.module = modules.length - 1;
    spec.index = slides.length;
    spec.beats = spec.beats && spec.beats.length ? spec.beats : [{}];
    // Optional opening card ({ label, head, sub, cue }): an extra first step that states
    // the problem before the figure appears. It holds the first beat's parameters, so the
    // figure does not move when the card lifts; every data-b / data-e shifts by one.
    if (spec.lead) {
      const b0 = Object.fromEntries(Object.entries(spec.beats[0]).filter(([k]) => !['cue', 'dur', 'demo'].includes(k)));
      spec.beats = [Object.assign(b0, { cue: spec.lead.cue }), ...spec.beats];
    }
    modules[spec.module].slides.push(spec.index);
    slides.push(spec);
  }

  // Slide n (1-based) of the lecture: title, minutes, notes, exercise, answer and
  // sources come verbatim from data/lecture-notes.js; spec adds the staging.
  function slide(n, spec) {
    const L = window.LECTURE.slides[n - 1];
    if (!modules.length || modules[modules.length - 1].title !== L.module) module(L.module);
    let notes = L.notes;
    for (const [a, b] of spec.fix || []) { if (!notes.includes(a)) console.warn('note fix not found', n, a); notes = notes.split(a).join(b); }
    add(Object.assign({ title: L.title, minutes: L.minutes, exercise: L.exercise, answer: L.answer, sources: L.sources.map(([l, u]) => [l, /^https?:/.test(u) ? u : 'resources/' + u]) }, spec, { notes: spec.notes || notes, n }));
  }

  // ---------- parameters ----------
  const META = new Set(['cue', 'dur', 'demo']);
  function params(s, b) {
    const p = Object.assign({}, s.base || {});
    for (let i = 0; i <= b; i++) for (const [k, v] of Object.entries(s.beats[i])) if (!META.has(k)) p[k] = v;
    return p;
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function lerp(a, b, t) {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every(x => typeof x === 'number')) return a.map((x, i) => x + (b[i] - x) * t);
    return t < 1 ? (t > 0 ? b : a) : b;
  }

  // ---------- drawing ----------
  function ctx() {
    const f = flat[idx], s = slides[f.s];
    return { p: cur, beat: Math.max(0, f.b - (s.lead ? 1 : 0)), s, g: g(), W, H, layer: $('layer'), q: sel => $('layer').querySelector(sel), qa: sel => [...$('layer').querySelectorAll(sel)] };
  }
  function draw() {
    const c = ctx();
    if (c.s.canvas) { c.g.setTransform(1, 0, 0, 1, 0, 0); c.g.clearRect(0, 0, $('cv').width, $('cv').height); c.g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    if (c.s.draw) c.s.draw(c);
    syncControls();
  }
  function reveal(b) {
    const s = slides[slideOn];
    if (s && s.lead) { stage().classList.toggle('leading', b === 0); b = Math.max(0, b - 1); }
    else stage().classList.remove('leading');
    const nodes = [...$('layer').querySelectorAll('[data-b],[data-e]'), ...$('controls').querySelectorAll('[data-b],[data-e]')];
    for (const el of nodes) {
      const on = b >= (+el.dataset.b || 0) && (el.dataset.e === undefined || b < +el.dataset.e);
      el.classList.toggle('off', !on); if (on) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true');
      if (el.matches('input,button')) el.tabIndex = on ? 0 : -1;
    }
  }
  function leadHTML(L) {
    return `<div class="lead-card">${L.label ? `<div class="lead-lbl">${L.label}</div>` : ''}<div class="lead-head">${L.head}</div>${L.sub ? `<div class="lead-sub">${L.sub}</div>` : ''}</div>`;
  }
  function renderTex(root) {
    for (const el of root.querySelectorAll('[data-tex]')) {
      try { katex.render(el.dataset.tex, el, { displayMode: !el.hasAttribute('data-inline'), output: 'htmlAndMathml', throwOnError: true, trust: false }); }
      catch (err) { el.textContent = el.dataset.tex; el.classList.add('tex-error'); console.error('TeX', el.dataset.tex, err); }
    }
  }

  // ---------- figure controls ----------
  let ctlDefs = [];
  function buildControls(s) {
    const box = $('controls'); box.replaceChildren(); ctlDefs = s.controls || [];
    for (const d of ctlDefs) {
      const wrap = document.createElement('div');
      wrap.className = 'ctl'; wrap.style.left = d.x + 'px'; wrap.style.top = d.y + 'px';
      if (d.b !== undefined) wrap.dataset.b = d.b; if (d.e !== undefined) wrap.dataset.e = d.e;
      if (d.type === 'choice') {
        const lab = document.createElement('span'); lab.textContent = d.label; if (d.label) wrap.append(lab);
        d.els = d.options.map(([val, text]) => {
          const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = text;
          bt.onclick = e => { e.stopPropagation(); stopDemo(); cur[d.key] = val; draw(); };
          wrap.append(bt); return [val, bt];
        });
      } else {
        const id = 'ctl-' + d.key;
        const lab = document.createElement('label'); lab.htmlFor = id; lab.textContent = d.label;
        const inp = document.createElement('input'); inp.type = 'range'; inp.id = id;
        inp.min = d.min; inp.max = d.max; inp.step = d.step || 1;
        const out = document.createElement('output'); out.htmlFor = id;
        inp.addEventListener('input', e => { e.stopPropagation(); stopDemo(); cur[d.key] = +inp.value; draw(); });
        inp.addEventListener('keydown', e => e.stopPropagation());
        inp.addEventListener('pointerdown', e => e.stopPropagation());
        wrap.append(lab, inp, out); d.inp = inp; d.out = out;
      }
      box.append(wrap);
    }
  }
  function syncControls() {
    for (const d of ctlDefs) {
      if (d.type === 'choice') { for (const [val, bt] of d.els) bt.setAttribute('aria-pressed', String(cur[d.key] === val)); continue; }
      const v = cur[d.key];
      if (document.activeElement !== d.inp || demoOn) d.inp.value = v;
      d.out.textContent = d.fmt ? d.fmt(v) : String(Math.round(v));
    }
  }

  // ---------- motion ----------
  function stopTween() { cancelAnimationFrame(tweenRaf); tweenRaf = 0; }
  function stopDemo() { cancelAnimationFrame(demoRaf); demoRaf = 0; demoOn = false; }
  function tweenTo(target, dur, then) {
    stopTween();
    const from = Object.assign({}, cur), keys = new Set([...Object.keys(from), ...Object.keys(target)]);
    if (reduced.matches || dur <= 0) { Object.assign(cur, target); draw(); then && then(); return; }
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / dur), e = ease(t);
      for (const k of keys) cur[k] = k in target ? lerp(from[k], target[k], e) : from[k];
      draw();
      if (t < 1) tweenRaf = requestAnimationFrame(step); else { tweenRaf = 0; then && then(); }
    };
    tweenRaf = requestAnimationFrame(step);
  }
  // A demonstration sweeps one parameter through keyframes, then holds the last.
  function runDemo(demo) {
    stopDemo();
    const seq = demo.seq, dur = demo.dur || 2600;
    if (reduced.matches) { cur[demo.key] = seq[seq.length - 1]; draw(); return; }
    const t0 = performance.now(), n = seq.length - 1; demoOn = true;
    const step = now => {
      const t = Math.min(1, (now - t0) / dur), k = Math.min(n - 1, Math.floor(t * n)), u = ease(t * n - k);
      cur[demo.key] = seq[k] + (seq[k + 1] - seq[k]) * (t === 1 ? 1 : u);
      if (demo.round) cur[demo.key] = Math.round(cur[demo.key]);
      draw();
      if (t < 1) demoRaf = requestAnimationFrame(step); else { demoRaf = 0; demoOn = false; draw(); }
    };
    demoRaf = requestAnimationFrame(step);
  }

  // ---------- navigation ----------
  function go(i, opt = {}) {
    if (i < 0 || i >= flat.length) return;
    stopTween(); stopDemo();
    const prevIdx = idx, prev = flat[prevIdx];
    idx = i;
    const f = flat[idx], s = slides[f.s], beat = s.beats[f.b];
    const target = params(s, f.b);
    const forwardStep = i === prevIdx + 1 && !opt.instant;
    if (f.s !== slideOn) {
      const old = slides[slideOn];
      // Adjacent slides can draw the same scene at two ends of a shared parameter.
      const join = old && !opt.instant && !reduced.matches && Math.abs(i - prevIdx) === 1
        && (forwardStep ? s : old).fromPrevious;
      const start = join && cur[join.key];
      if (old && old.leave) old.leave();
      const layer = $('layer');
      layer.classList.add('noanim');
      layer.innerHTML = (s.html ? s.html(target) : '') + (s.lead ? leadHTML(s.lead) : '');
      renderTex(layer);
      buildControls(s);
      cur = Object.assign({}, target);
      if (join) cur[join.key] = start;
      if (!s.canvas) { g().setTransform(1, 0, 0, 1, 0, 0); g().clearRect(0, 0, $('cv').width, $('cv').height); }
      slideOn = f.s;
      reveal(f.b);
      if (s.enter) s.enter(ctx());
      draw();
      void layer.offsetWidth; layer.classList.remove('noanim');
      if (join) tweenTo(target, join.dur);
      else if (!reduced.matches && !opt.instant && prev) {
        const dir = f.s > prev.s ? 1 : -1;
        for (const el of [layer, $('cv'), $('controls')])
          el.animate([{ opacity: 0, transform: `translateX(${48 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.08)' });
      }
      if (beat.demo && forwardStep) runDemo(beat.demo);
      else if (beat.demo) { cur[beat.demo.key] = beat.demo.seq[beat.demo.seq.length - 1]; draw(); }
    } else {
      reveal(f.b);
      const after = () => { if (beat.demo && forwardStep) runDemo(beat.demo); };
      if (beat.demo && !forwardStep) target[beat.demo.key] = beat.demo.seq[beat.demo.seq.length - 1];
      tweenTo(target, opt.instant ? 0 : (beat.dur ?? 900), after);
    }
    syncChrome();
  }
  function replay() {
    const f = flat[idx], s = slides[f.s];
    if (f.b > 0) { stopTween(); stopDemo(); cur = Object.assign({}, params(s, f.b - 1)); idx = idx - 1; reveal(f.b - 1); draw(); setTimeout(() => go(idx + 1), 60); }
    else if (s.fromPrevious && idx > 0) {
      const next = idx;
      go(next - 1, { instant: true });
      go(next);
    } else { slideOn = -1; go(idx); }
  }
  function slideStart(si) { return flat.findIndex(f => f.s === si); }

  // ---------- chrome: scrubber, buttons, notes, contents ----------
  function syncChrome() {
    const f = flat[idx], s = slides[f.s];
    const sc = $('scrub'); sc.max = flat.length - 1; sc.value = idx;
    sc.style.setProperty('--p', (idx / (flat.length - 1) * 100) + '%');
    sc.setAttribute('aria-valuetext', `${s.title}, step ${f.b + 1} of ${s.beats.length}`);
    $('back').disabled = idx === 0; $('next').disabled = idx === flat.length - 1;
    $('srdesc').textContent = s.title + (s.beats.length > 1 ? `, step ${f.b + 1} of ${s.beats.length}` : '');
    document.title = s.title + ' · PointNet and Its Descendants';
    history.replaceState(null, '', `#${f.s + 1}.${f.b + 1}`);
    updateNotes();
  }
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function schedule(si) {
    let t = 0; for (let i = 0; i < si; i++) t += slides[i].minutes || 0;
    return [t, t + (slides[si].minutes || 0)];
  }
  function notesHTML() {
    const f = flat[idx], s = slides[f.s], beat = s.beats[f.b];
    const [t0, t1] = schedule(f.s);
    const nxt = f.b + 1 < s.beats.length ? (s.beats[f.b + 1].cue ? 'Next step: ' + s.beats[f.b + 1].cue : 'Next step') : (slides[f.s + 1] ? 'Next slide: ' + slides[f.s + 1].title : 'End of talk');
    const el = clockStart ? Math.floor((Date.now() - clockStart) / 1000) : null;
    const clock = el === null ? '' : `<span class="clock">${String(Math.floor(el / 60)).padStart(2, '0')}:${String(el % 60).padStart(2, '0')} elapsed</span>`;
    return `<div class="meta">${esc(s.moduleTitle || modules[s.module].title)} · slide ${f.s + 1} of ${slides.length} · step ${f.b + 1}/${s.beats.length} · scheduled ${t0}–${t1} min ${clock}</div>
      <h1>${esc(s.title)}</h1>
      ${beat.cue ? `<p class="cue">${esc(beat.cue)}</p>` : ''}
      <p>${esc(s.notes)}</p>
      ${s.exercise ? `<p><b>Exercise.</b> ${esc(s.exercise)}</p>` : ''}
      ${s.answer ? `<details><summary>Answer</summary><p>${esc(s.answer)}</p></details>` : ''}
      ${s.sources && s.sources.length ? `<p class="src"><b>Sources.</b> ${s.sources.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join(' · ')}</p>` : ''}
      <p class="next">${esc(nxt)}</p>
      <p class="keys">→ / Space / PageDown advance · ← / PageUp reverse · Home / End · F full screen · R replay step · G contents · N notes window · Shift+N notes overlay</p>`;
  }
  function updateNotes() {
    if ($('notesDlg').open) $('notesBody').innerHTML = notesHTML();
    if (presenter && !presenter.closed) presenter.document.getElementById('b').innerHTML = notesHTML();
  }
  function openPresenter() {
    presenter = window.open('', 'pcmPresenter', 'width=920,height=780');
    if (!presenter) return false;
    const d = presenter.document;
    d.open();
    d.write(`<!doctype html><title>Presenter notes</title><style>
      body{background:#111;color:#e9ecec;font:21px/1.55 "Fira Sans",system-ui,sans-serif;margin:0;padding:28px 40px;max-width:980px}
      h1{font-size:30px;margin:.2em 0 .5em;font-weight:600} .meta{color:#8d989e;font-size:16px} .clock{color:#ffc581;margin-left:10px}
      .cue{color:#ffc581;font-size:24px} a{color:#79ddd2} .src{font-size:17px;color:#b8c1c6} .next{color:#a7b9ff} .keys{color:#6f7a81;font-size:15px}
      details{background:#1b1e20;padding:6px 12px;border-radius:6px} button{font:inherit;font-size:15px;background:none;color:#b8c1c6;border:1px solid #5d676e;border-radius:5px}
    </style><div style="display:flex;gap:8px"><button id="rs">Start/restart clock</button><button id="pv">←</button><button id="nx">→</button></div><div id="b"></div>`);
    d.close();
    d.getElementById('rs').onclick = () => { clockStart = Date.now(); updateNotes(); };
    d.getElementById('pv').onclick = () => go(idx - 1);
    d.getElementById('nx').onclick = () => go(idx + 1);
    presenter.addEventListener('keydown', onKey);
    updateNotes();
    return true;
  }
  function toggleOverlay() {
    const dlg = $('notesDlg');
    if (dlg.open) dlg.close(); else { $('notesBody').innerHTML = notesHTML(); dlg.showModal(); }
  }
  function toggleNotes() {
    if (presenter && !presenter.closed) { presenter.close(); presenter = null; return; }
    if (!openPresenter()) toggleOverlay();
  }
  function buildToc() {
    const body = $('tocBody'); const cs = flat[idx].s;
    body.innerHTML = modules.map(m => `<h3>${esc(m.title)}</h3><ol start="${m.slides[0] + 1}">${m.slides.map(si => `<li class="${si === cs ? 'cur' : ''}"><button data-s="${si}">${esc(slides[si].title)}</button></li>`).join('')}</ol>`).join('');
    body.querySelectorAll('button[data-s]').forEach(b => b.onclick = () => { $('tocDlg').close(); go(slideStart(+b.dataset.s), { instant: true }); });
  }
  function toggleToc() { const d = $('tocDlg'); if (d.open) d.close(); else { buildToc(); d.showModal(); } }

  // Keep the entire deck, including notes and contents, inside the fullscreen root.
  const inFullScreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  let hideTimer, noticeTimer;
  function showNavigation() {
    if (!inFullScreen()) return;
    document.documentElement.classList.remove('idle');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => document.documentElement.classList.add('idle'), 1800);
  }
  function syncFullScreen() {
    const active = inFullScreen(), root = document.documentElement;
    clearTimeout(hideTimer);
    root.classList.toggle('presenting', active);
    root.classList.toggle('idle', active);
    const text = active ? 'Exit full screen' : 'Enter full screen';
    $('fullscreen').setAttribute('aria-label', text);
    $('fullscreen').title = text + ' (F)';
    $('screenNotice').hidden = true;
    fit();
  }
  async function toggleFullScreen() {
    const root = document.documentElement;
    $('fullscreen').blur();
    try {
      if (inFullScreen()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    } catch {
      const notice = $('screenNotice');
      notice.textContent = 'Full screen is unavailable here. Open the lecture in a browser tab.';
      notice.hidden = false;
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => { notice.hidden = true; }, 3500);
    }
  }

  // ---------- input ----------
  function onKey(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key;
    if (k === 'n' || k === 'N') { e.preventDefault(); if (e.shiftKey) toggleOverlay(); else toggleNotes(); return; }
    if (k === 'g' || k === 'G') { e.preventDefault(); toggleToc(); return; }
    if ($('tocDlg').open || $('notesDlg').open) return;
    if (k === 'f' || k === 'F' || (k === 'Escape' && inFullScreen())) {
      e.preventDefault();
      if (!e.repeat) toggleFullScreen();
      return;
    }
    if (k === ' ' && e.target.closest && e.target.closest('button,a,summary,input')) return;
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown') { e.preventDefault(); go(idx + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); go(idx - 1); }
    else if (k === 'Home') { e.preventDefault(); go(0, { instant: true }); }
    else if (k === 'End') { e.preventDefault(); go(flat.length - 1, { instant: true }); }
    else if (k === 'r' || k === 'R') { e.preventDefault(); replay(); }
  }
  let dpr = 1;
  function fit() {
    const k = Math.min(innerWidth / W, innerHeight / H);
    document.documentElement.style.setProperty('--k', k);
    const want = Math.min(3, Math.max(1, (window.devicePixelRatio || 1) * k));
    if (Math.abs(want - dpr) > .01 || $('cv').width !== Math.round(W * want)) {
      dpr = want; $('cv').width = Math.round(W * dpr); $('cv').height = Math.round(H * dpr);
      if (flat.length) draw();
    }
  }
  function start() {
    flat = [];
    slides.forEach((s, si) => s.beats.forEach((_, b) => flat.push({ s: si, b })));
    fit(); addEventListener('resize', fit);
    document.addEventListener('keydown', onKey);
    $('fullscreen').onclick = toggleFullScreen;
    document.addEventListener('fullscreenchange', syncFullScreen);
    document.addEventListener('webkitfullscreenchange', syncFullScreen);
    document.addEventListener('pointermove', showNavigation, { passive: true });
    $('back').onclick = e => { e.stopPropagation(); go(idx - 1); };
    $('next').onclick = e => { e.stopPropagation(); go(idx + 1); };
    $('closeNotes').onclick = () => $('notesDlg').close();
    $('closeToc').onclick = () => $('tocDlg').close();
    const sc = $('scrub');
    sc.addEventListener('input', () => go(+sc.value, { instant: true }));
    sc.addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); onKey(e); } });
    let down = null;
    const st = stage();
    st.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('a,button,input,label,[data-i],#scrub')) return;
      down = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    st.addEventListener('pointerup', e => {
      if (!down || down.id !== e.pointerId) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.4 * Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1));
      else if (Math.hypot(dx, dy) < 12) go(idx + 1);
    });
    reduced.addEventListener('change', () => go(idx, { instant: true }));
    setInterval(() => { if (clockStart) updateNotes(); }, 1000);
    const fromHash = () => {
      const m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash);
      if (!m) return 0;
      const si = Math.max(1, Math.min(slides.length, +m[1])) - 1, b = Math.max(1, Math.min(slides[si].beats.length, +(m[2] || 1))) - 1;
      return Math.max(0, flat.findIndex(f => f.s === si && f.b === b));
    };
    // A typed or bookmarked #slide.beat jumps there; our own hash writes match idx and are ignored.
    addEventListener('hashchange', () => { const t = fromHash(); if (t !== idx) go(t, { instant: true }); });
    go(fromHash(), { instant: true });
  }

  // ---------- authoring helpers ----------
  const rv = (b, e) => (b !== undefined && b !== null ? ` data-b="${b}"` : '') + (e !== undefined && e !== null ? ` data-e="${e}"` : '');
  const h = {
    esc,
    rv,
    // Positioned block. o: {w, cls, b, e, style, align}
    at(x, y, content, o = {}) {
      const st = `left:${x}px;top:${y}px;` + (o.w ? `width:${o.w}px;` : '') + (o.align ? `text-align:${o.align};` : '') + (o.style || '');
      return `<div class="abs ${o.cls || ''}" style="${st}"${rv(o.b, o.e)}${o.id ? ` id="${o.id}"` : ''}>${content}</div>`;
    },
    tex(tex, o = {}) { return `<div class="eq ${o.cls || ''}" data-tex="${esc(tex)}"${o.inline ? ' data-inline' : ''}></div>`; },
    itex(tex) { return `<span data-tex="${esc(tex)}" data-inline></span>`; },
    // Table. rows[0] is the header. o.rowB[i] reveals body row i; o.cellB['r,c'] reveals a cell's content; o.hl rows/cells.
    table(rows, o = {}) {
      const head = rows[0] ? `<tr>${rows[0].map((c, j) => `<th class="${(o.num || []).includes(j) ? 'num' : ''}">${c}</th>`).join('')}</tr>` : '';
      const body = rows.slice(1).map((r, i) => {
        const rb = o.rowB ? o.rowB[i] : undefined, re = o.rowE ? o.rowE[i] : undefined;
        const cls = (o.hlRows || []).includes(i) ? 'hl' : '';
        return `<tr class="${cls}"${rv(rb, re)}>${r.map((c, j) => {
          const key = i + ',' + j; const cb = o.cellB && o.cellB[key];
          const cc = [(o.num || []).includes(j) ? 'num' : '', (o.quiet || []).includes(j) ? 'q' : '', (o.hlCells || []).includes(key) ? 'hl' : ''].join(' ');
          return `<td class="${cc}">${cb !== undefined ? `<span${rv(cb)}>${c}</span>` : c}</td>`;
        }).join('')}</tr>`;
      }).join('');
      return `<table class="t ${o.cls || ''}" style="${o.style || ''}">${head}${body}</table>`;
    },
    ask(label, text, o = {}) { return h.at(o.x ?? 80, o.y ?? 80, `<span class="lbl">${label}</span>${text}`, { cls: 'ask', w: o.w || 620, b: o.b, e: o.e }); },
  };
  const svg = {
    open(o = {}) { return `<svg class="full" viewBox="0 0 ${W} ${H}" aria-hidden="true"${o.id ? ` id="${o.id}"` : ''}>`; },
    close: '</svg>',
    line(x1, y1, x2, y2, stroke = 'var(--rule)', w = 2, o = {}) { return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.cap ? ` stroke-linecap="${o.cap}"` : ''}${rv(o.b, o.e)}${o.attr || ''}/>`; },
    text(x, y, t, o = {}) { return `<text x="${x}" y="${y}" font-size="${o.size || 28}" text-anchor="${o.anchor || 'start'}"${o.cls ? ` class="${o.cls}"` : ''}${o.weight ? ` font-weight="${o.weight}"` : ''}${o.fill ? ` style="fill:${o.fill}"` : ''}${rv(o.b, o.e)}${o.attr || ''}>${t}</text>`; },
    circle(cx, cy, r, fill, o = {}) { return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op !== undefined ? ` opacity="${o.op}"` : ''}${rv(o.b, o.e)}${o.attr || ''}/>`; },
    rect(x, y, w, hh, fill, o = {}) { return `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, hh)}" fill="${fill}"${o.rx ? ` rx="${o.rx}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op !== undefined ? ` opacity="${o.op}"` : ''}${rv(o.b, o.e)}${o.attr || ''}/>`; },
    path(d, stroke = 'var(--ink)', w = 2, o = {}) { return `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${o.fill || 'none'}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"${o.op !== undefined ? ` opacity="${o.op}"` : ''}${rv(o.b, o.e)}${o.attr || ''}/>`; },
    arrow(x1, y1, x2, y2, color = 'var(--quiet)', w = 2.5, o = {}) {
      const a = Math.atan2(y2 - y1, x2 - x1), hl = o.head || 14;
      const p1 = [x2 - hl * Math.cos(a - .42), y2 - hl * Math.sin(a - .42)], p2 = [x2 - hl * Math.cos(a + .42), y2 - hl * Math.sin(a + .42)];
      return `<g${rv(o.b, o.e)}><line x1="${x1}" y1="${y1}" x2="${x2 - hl * .7 * Math.cos(a)}" y2="${y2 - hl * .7 * Math.sin(a)}" stroke="${color}" stroke-width="${w}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/><path d="M${x2} ${y2}L${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}Z" fill="${color}"/></g>`;
    },
    g(inner, o = {}) { return `<g${o.id ? ` id="${o.id}"` : ''}${rv(o.b, o.e)}${o.attr || ''}>${inner}</g>`; },
  };
  const fmt = {
    n(v, d = 0) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); },
    minus(s) { return String(s).replace(/-/g, '−'); },
  };
  return { module, add, slide, start, redraw: () => draw(), go, h, svg, fmt, W, H, get slides() { return slides; }, get index() { return idx; }, get flat() { return flat; }, get cur() { return cur; } };
})();
