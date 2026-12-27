// Deck engine. A scene is a list of frames of numeric state plus render(state).
// Every picture is a pure function of the state, so any advance can be reversed, interrupted or replayed.
window.Deck = (() => {
  const W = 1920, H = 1080, SVGNS = 'http://www.w3.org/2000/svg';
  const scenes = [], beats = [];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let stage, nav, cur = -1, live = null, job = null, clock = 0, last = 0, held = false;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = u => u * u * (3 - 2 * u);

  /* ---------- small drawing helpers handed to each scene ---------- */
  function svg(tag, attrs, parent, text) {
    const el = document.createElementNS(SVGNS, tag);
    if (tag === 'text' && !('fill' in attrs)) el.setAttribute('fill', /tick/.test(attrs.class) ? '#bdbbb5' : '#f2f0e9');
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (text != null) el.textContent = text;
    parent && parent.append(el);
    return el;
  }
  const at = (el, attrs) => { for (const k in attrs) el.setAttribute(k, attrs[k]); return el; };
  function op(el, v) {
    v = clamp(v);
    if (el._op === v) return el;
    el._op = v; el.style.opacity = v; el.style.visibility = v < .004 ? 'hidden' : 'visible';
    return el;
  }

  function context(scene) {
    const root = document.createElement('section');
    root.className = 'scene'; root.id = 's-' + scene.id; root.setAttribute('aria-label', scene.name);
    const art = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true' }, root);
    const ctx = {
      root, art, at, op, sliders: [],
      svg: (tag, attrs, parent = art, text) => svg(tag, attrs, parent, text),
      g: (cls, parent) => svg('g', cls ? { class: cls } : {}, parent || art),
      html(x, y, cls, inner, align = 'left') {
        const el = document.createElement('div');
        el.className = 'at ' + (cls || ''); el.style.left = x + 'px'; el.style.top = y + 'px';
        el.style.transform = `translate(${align === 'center' ? -50 : align === 'right' ? -100 : 0}%,-50%)`;
        el.style.textAlign = align;
        if (inner != null) el.innerHTML = inner;
        root.append(el); return el;
      },
      // A sentence that earns the screen: fixed measure, balanced lines.
      say(x, y, w, inner, size = 62) { const el = ctx.html(x, y, 'say', inner, 'center'); el.style.width = w + 'px'; el.style.fontSize = size + 'px'; return el; },
      tex(x, y, src, size = 44, align = 'left', cls = '') {
        const el = ctx.html(x, y, 'tex ' + cls, null, align);
        el.style.fontSize = size + 'px';
        katex.render('\\displaystyle ' + paintTex(src), el, { displayMode: false, output: 'htmlAndMathml', throwOnError: true, trust: false });
        return el;
      },
      canvas(x, y, w, h, scale = 1) {
        const c = document.createElement('canvas');
        c.width = w * scale; c.height = h * scale; c.className = 'at';
        c.style.cssText += `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
        root.insertBefore(c, art); return c;
      },
      // A slider edits one state key. `show` names the state key that controls its visibility.
      slider({ x, y, w = 460, label, key, show, min, max, step, fmt }) {
        const box = ctx.html(x, y, 'control'); box.style.width = w + 'px';
        const id = scene.id + '-' + key;
        box.innerHTML = `<label for="${id}"><span>${label}</span><output for="${id}"></output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}">`;
        const input = box.querySelector('input'), out = box.querySelector('output');
        input.addEventListener('input', () => {
          settle();
          scene.state[key] = input.valueAsNumber; scene.held.add(key); paint(scene);
        });
        input.addEventListener('pointerup', () => input.blur());
        ctx.sliders.push(s => {
          const v = show ? s[show] : 1; op(box, v); input.disabled = v < .5;
          if (Math.abs(input.valueAsNumber - s[key]) > step / 2) input.value = s[key];
          out.textContent = fmt(s[key]);
        });
        return box;
      }
    };
    return ctx;
  }

  // Colour names used inside LaTeX: \windy{..}, \calm{..}, \hot{..} current focus, \alt{..}, \dim{..}
  const INK = { sev: '#ff8370', one: '#86d8ca', hot: '#ffd54a', alt: '#f3a6c8', dim: '#8d8b85' };
  const paintTex = src => src.replace(/\\(sev|one|hot|alt|dim)\{/g, (_, k) => `\\textcolor{${INK[k]}}{`);

  function add(def) {
    const base = Object.keys(def.frames[0]).filter(k => k[0] !== '_');
    let acc = {};
    def.full = def.frames.map(f => {
      for (const k in f) if (k[0] !== '_' && !base.includes(k)) throw new Error(`${def.id}: "${k}" is missing from the first frame`);
      acc = { ...acc, ...Object.fromEntries(Object.entries(f).filter(([k]) => k[0] !== '_')) };
      return { ...acc };
    });
    def.sources ??= []; def.held = new Set(); scenes.push(def);
  }

  function ready(scene) {
    if (scene.ctx) return scene;
    scene.ctx = context(scene); scene.view = scene.build(scene.ctx);
    stage.append(scene.ctx.root); return scene;
  }
  function paint(scene) {
    scene.view(scene.state);
    for (const f of scene.ctx.sliders) f(scene.state);
  }

  /* ---------- one clock ---------- */
  function run(ms, step, done) {
    cancelAnimationFrame(clock);
    job = { t: 0, ms: Math.max(1, ms), step, done }; last = performance.now();
    step(0); clock = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!job) return;
    if (!held) job.t += Math.min(64, now - last);
    last = now;
    const j = job, u = clamp(j.t / j.ms);
    j.step(u);
    if (u < 1) clock = requestAnimationFrame(tick);
    else { job = null; j.done && j.done(); }
  }
  // Jump the current move to its end.
  function settle() { if (job) { const j = job; job = null; cancelAnimationFrame(clock); j.step(1); j.done && j.done(); } }
  // Stop where we are; the next move starts from the displayed values.
  function halt() { if (job) { const j = job; job = null; cancelAnimationFrame(clock); if (j.must) j.must(); } }

  function tween(scene, target, frame, back, done) {
    const from = { ...scene.state }, keys = Object.keys(target).filter(k => from[k] !== target[k]);
    const t = frame._t || {}, ms = (frame._d || 900) * (back ? Math.min(1, 1400 / (frame._d || 900)) : 1);
    run(ms, u => {
      for (const k of keys) {
        let [a, b] = t[k] || [0, 1];
        if (back) [a, b] = [1 - b, 1 - a];
        const v = clamp((u - a) / Math.max(1e-6, b - a));
        scene.state[k] = u >= 1 ? target[k] : from[k] + (target[k] - from[k]) * (frame._lin?.includes(k) ? v : ease(v));
      }
      paint(scene);
    }, done);
  }

  function mount(scene, state) {
    ready(scene);
    for (const s of scenes) if (s.ctx) s.ctx.root.classList.toggle('on', s === scene);
    scene.ctx.root.style.opacity = 1;
    scene.state = { ...state }; scene.held.clear(); live = scene; paint(scene);
  }
  function goal(scene, f, fromF) {
    const t = { ...scene.full[f] };
    for (const k of [...scene.held]) {
      if (fromF != null && scene.full[f][k] === scene.full[fromF][k]) t[k] = scene.state[k];
      else scene.held.delete(k);
    }
    return t;
  }

  function go(i, { jump = false } = {}) {
    if (nav?.boardOpen) return;
    i = clamp(Math.round(i), 0, beats.length - 1);
    if (i === cur && !jump) return;
    const was = cur; cur = i; nav.update(i);
    try { history.replaceState(null, '', '#' + (i + 1)); } catch { }
    const [s, f] = beats[i], next = scenes[s], step = i - was, instant = jump || calm.matches || Math.abs(step) !== 1 || was < 0;
    if (job?.swap) settle(); halt();
    announce();
    if (instant) {
      if (live === next) { next.state = { ...next.full[f] }; next.held.clear(); paint(next); }
      else mount(next, next.full[f]);
      preload(s); return;
    }
    if (live === next) {
      tween(next, goal(next, f, beats[was][1]), step > 0 ? next.frames[f] : next.frames[beats[was][1]], step < 0);
      return;
    }
    if (step > 0 && next.enter) {                       // continuous handoff: same picture, new scene
      mount(next, { ...next.full[0], ...next.enter });
      tween(next, next.full[0], next.frames[0], false);
    } else if (step < 0 && live.enter) {
      const old = live;
      tween(old, { ...old.full[0], ...old.enter }, old.frames[0], true, () => mount(next, next.full[f]));
      job.swap = true;
    } else {                                            // clear the stage, then bring in the next question
      const old = live; ready(next); let swapped = false;
      run(760, u => {
        if (u < .42) old.ctx.root.style.opacity = 1 - ease(u / .42);
        else { if (!swapped) { swapped = true; mount(next, step > 0 && next.intro ? { ...next.full[f], ...next.intro } : next.full[f]); } next.ctx.root.style.opacity = ease(clamp((u - .46) / .54)); }
      }, () => { if (step > 0 && next.intro) tween(next, next.full[0], next.frames[0], false); });   // a scene with an intro plays into its first frame
      job.swap = true;
    }
    preload(s);
  }
  function preload(s) { setTimeout(() => { if (scenes[s + 1]) ready(scenes[s + 1]); }, 900); }
  function replay() {
    const [s, f] = beats[cur], sc = scenes[s]; if (f === 0 && !sc.intro) return;
    halt(); if (f === 0) { sc.state = { ...sc.full[0], ...sc.intro }; sc.held.clear(); tween(sc, { ...sc.full[0] }, sc.frames[0], false); return; }
    sc.state = { ...sc.full[f - 1] }; sc.held.clear(); tween(sc, { ...sc.full[f] }, sc.frames[f], false);
  }

  // tell screen readers where we are
  function announce() { const el = document.getElementById('live'); if (el) el.textContent = scenes[beats[cur][0]].name + ', step ' + (beats[cur][1] + 1); }

  function key(e) {
    if (nav.handleBoardKey(e)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const range = e.target?.closest?.('input[type="range"]');
    if (range && /^(Arrow|Home|End)/.test(e.key)) return;       // the focused control keeps its own keys
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { if (e.target?.closest?.('a,button') && (k === ' ' || k === 'Enter')) return; go(cur + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) go(cur - 1);
    else if (k === 'Home') go(0, { jump: true });
    else if (k === 'End') go(beats.length - 1, { jump: true });
    else if (k === 'r' || k === 'R') replay();
    else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    else return;
    e.preventDefault();
  }

  function fit() {
    const k = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = `translate(${(innerWidth - W * k) / 2}px,${(innerHeight - H * k) / 2}px) scale(${k})`;
  }

  function start() {
    stage = document.getElementById('stage');
    scenes.forEach((sc, s) => sc.frames.forEach((_, f) => beats.push([s, f])));
    nav = ProjectionControls.mount({ count: beats.length, goTo: i => go(i), replayAtEnd: true, onBoardChange: open => { held = open; } });
    addEventListener('keydown', key); addEventListener('resize', fit); fit();
    addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1)); if (n && n - 1 !== cur) go(n - 1, { jump: true }); });
    let x0 = null;
    addEventListener('touchstart', e => { x0 = e.target.closest('input,a,button') ? null : e.changedTouches[0].clientX; }, { passive: true });
    addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1)); });
    go((parseInt(location.hash.slice(1)) || 1) - 1, { jump: true });
  }

  return { add, start, go, svg, clamp, ease, scenes, beats, settle,
    get index() { return cur; }, get busy() { return !!job; }, get state() { return live?.state; }, get scene() { return live?.id; } };
})();
