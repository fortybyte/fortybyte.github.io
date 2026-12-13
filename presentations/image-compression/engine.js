'use strict';
// Talk engine.
// A slide owns a sequence of beats. Each beat sets parameters; numeric parameters
// animate from the state currently on screen, so an interrupted move continues
// from where it stopped. Elements carry data-b / data-e to appear on beat b and
// leave on beat e.
const TALK_TITLE = 'Applications of PCA in Compression';
const TALK = (() => {
  const W = 1600, H = 900;
  const slides = [], modules = [];
  let flat = [], idx = 0, cur = {}, slideOn = -1, demoRaf = 0, demoOn = false;
  let navigation = null;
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
    modules[spec.module].slides.push(spec.index);
    slides.push(spec);
  }

  // ---------- parameters ----------
  const META = new Set(['dur', 'demo','inspect']);
  function params(s, b) {
    const p = Object.assign({}, s.base || {});
    for (const beat of s.beats.slice(0,b+1)) {
      if (beat.demo) p[beat.demo.key] = beat.demo.seq.at(-1);
      for (const key of Object.keys(beat)) if (!META.has(key)) p[key]=beat[key];
    }
    return p;
  }
  const ease = t => t*t*t*(10+t*(-15+6*t));
  const unit = t => Math.max(0, Math.min(1,t));
  function lerp(a, b, t) {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every(x => typeof x === 'number')) return a.map((x, i) => x + (b[i] - x) * t);
    return t < 1 ? (t > 0 ? b : a) : b;
  }

  // ---------- drawing ----------
  function ctx() {
    const f = flat[displayed], s = slides[f.s];
    return { p: cur, beat: f.b, s, g: g(), W, H, layer: $('layer'), q: sel => $('layer').querySelector(sel), qa: sel => [...$('layer').querySelectorAll(sel)] };
  }
  function draw() {
    const c = ctx();
    if (c.s.canvas) { c.g.setTransform(1, 0, 0, 1, 0, 0); c.g.clearRect(0, 0, $('cv').width, $('cv').height); c.g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    if (c.s.draw) { c.g.save(); c.s.draw(c); c.g.restore(); }
    syncControls();
  }
  // A reveal is an opacity track. Retarget from the currently painted frame.
  function tracks(b) {
    const nodes = stage().querySelectorAll('[data-b],[data-e]');
    return Array.from(nodes, el => {
      const on = b >= (+el.dataset.b || 0) && (el.dataset.e === undefined || b < +el.dataset.e);
      const from = +(el.dataset.progress ?? el.style.opacity ?? 0);
      el.inert = !on;
      if (on) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden','true');
      return {el, from, to:+on};
    });
  }
  function paint(list,t,replace) {
    for (const {el,from,to} of list) {
      const u = replace ? (to ? (t-.36)/.64 : t/.34) : t;
      const progress=from+(to-from)*ease(unit(u));
      el.style.opacity = progress;
      if (el.classList.contains('sweep')) {
        el.style.clipPath='inset(0 '+100*(1-progress)+'% 0 0)';
        el.style.opacity=progress>0?1:0;
        el.dataset.progress=progress;
      }
    }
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
          bt.onclick = e => { e.stopPropagation(); stopDemo(); hand=d.key; cur[d.key] = val; draw(); };
          wrap.append(bt); return [val, bt];
        });
      } else {
        const id = 'ctl-' + d.key;
        const lab = document.createElement('label'); lab.htmlFor = id; lab.textContent = d.label;
        const inp = document.createElement('input'); inp.type = 'range'; inp.id = id;
        inp.min = d.min; inp.max = d.max; inp.step = d.step || 1;
        const out = document.createElement('output'); out.htmlFor = id;
        inp.addEventListener('input', e => { e.stopPropagation(); stopDemo(); hand=d.key; cur[d.key] = +inp.value; draw(); });
        inp.addEventListener('keydown', e => e.stopPropagation());
        inp.addEventListener('pointerdown', e => { e.stopPropagation(); stopDemo(); hand=d.key; });
        wrap.append(lab, inp, out); d.inp = inp; d.out = out;
      }
      box.append(wrap);
    }
  }
  function syncControls() {
    for (const d of ctlDefs) {
      if (d.type === 'choice') { for (const [val, bt] of d.els) bt.setAttribute('aria-pressed', String(cur[d.key] === val)); continue; }
      const v = cur[d.key];
      d.inp.value = v;
      d.out.textContent = d.fmt ? d.fmt(v) : String(Math.round(v));
    }
  }

  // ---------- motion ----------

  function stopDemo() { cancelAnimationFrame(demoRaf); demoRaf = 0; demoOn = false; }
  let hand=null,bridge=null;
  let displayed = 0, sceneFrame = 0, replayTimer = 0;
  function animate(ms,frame,done) {
    const start=performance.now();
    function tick(now) {
      const t=unit((now-start)/ms);
      frame(t);
      if(t<1) sceneFrame=requestAnimationFrame(tick);
      else { sceneFrame=0; done?.(); }
    }
    sceneFrame=requestAnimationFrame(tick);
  }
  function runDemo({key,seq,dur,round}) {
    const values=[cur[key],...seq.slice(1)];
    const n=values.length-1, start=performance.now();
    demoOn=true;
    function step(now) {
      const t=unit((now-start)/dur), j=Math.min(n-1,Math.floor(t*n));
      const val=lerp(values[j],values[j+1],ease(t*n-j));
      cur[key]=round?Math.round(val):val;
      draw();
      if(t<1) demoRaf=requestAnimationFrame(step); else stopDemo();
    }
    demoRaf=requestAnimationFrame(step);
  }
  function go(i,opt={}) {
    if (!flat[i]) return;
    const pending=bridge;
    if(pending && !opt.instant && !reduced.matches && pending.indices.includes(i)){
      cancelAnimationFrame(sceneFrame);idx=i;syncChrome();pending.move(i);return;
    }
    const interrupted=!!pending;
    if(pending){pending.finish();bridge=null;}
    const handBefore=hand; hand=null; clearTimeout(replayTimer); cancelAnimationFrame(sceneFrame); stopDemo();
    const forward=i===idx+1||opt.replay;
    idx=i; syncChrome();
    const {s:si,b}=flat[i],s=slides[si],beat=s.beats[b];
    const instant=opt.instant||reduced.matches||slideOn<0;
    const demo=!instant&&forward&&beat.demo;
    const target=params(s,b);
    const stageEl=stage(), alpha=()=>stageEl.style.opacity===''?1:+stageEl.style.opacity;
    const carry = !interrupted && alpha()===1 && Math.abs(i-displayed)===1 && !instant && stageEl.querySelector('[data-carry]') && s.carry &&
      (slides[slideOn]?.carry===s.carry) && (b===0||b===s.beats.length-1) &&
      +stageEl.querySelector('[data-carry]').parentNode.style.opacity===1;
    function mount() {
      slides[slideOn]?.leave?.();
      displayed=i; slideOn=si;
      const layer=$('layer');
      layer.innerHTML=s.html?.(target)||'';
      renderTex(layer); buildControls(s);
      cur={...target};
      if(demo) cur[demo.key]=demo.seq[0];
      if(!s.canvas) g().clearRect(0,0,W,H);
      paint(tracks(b),1,false);
      s.enter?.(ctx()); draw();
    }
    const opacity=alpha();
    // Adjacent stops on one scene use the normal parameter tween, including
    // reverse navigation and retargeting while the camera is moving.
    if(s.continuous && s.continuous===slides[slideOn]?.continuous) slideOn=si;
    if(si!==slideOn) {
      if(instant) {mount();stageEl.style.opacity=1;return;}
      if(carry){
        const tag=stageEl.querySelector('[data-carry]');
        const box=tag.parentNode;
        const shared=box.cloneNode(true);
        shared.removeAttribute('data-b');shared.removeAttribute('data-e');
        shared.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
        shared.removeAttribute('inert');shared.removeAttribute('aria-hidden');
        shared.setAttribute('aria-hidden','true');
        shared.style.pointerEvents='none';
        const layer=$('layer');
        const pieces=[$('cv'),$('controls'),layer];
        const fade=v=>pieces.forEach(el=>el.style.opacity=v);
        stageEl.append(shared);box.style.opacity=0;
        const indices=[Math.min(displayed,i),Math.max(displayed,i)];
        let position=forward?0:1;
        // Reuse mount functions for both ends. The readout stays outside the fading layers.
        const rebuild=at=>{
          if(at===i){mount();return;}
          const f=flat[at],spec=slides[f.s];
          displayed=at;slideOn=f.s;cur=params(spec,f.b);
          layer.innerHTML=spec.html(cur);renderTex(layer);buildControls(spec);paint(tracks(f.b),1,false);draw();
        };
        function finish(){
          shared.remove();fade(1);
          layer.querySelector('[data-carry]').parentNode.style.opacity=1;
        }
        function move(at){
          const start=position,end=indices.indexOf(at);
          animate(Math.max(180,960*Math.abs(end-start)),t=>{
            position=lerp(start,end,ease(t));
            const desired=indices[+(position>=.5)];
            if(displayed!==desired){rebuild(desired);layer.querySelector('[data-carry]').parentNode.style.opacity=0;}
            shared.style.top=lerp(472,205,position)+'px';
            shared.style.left=lerp(920,950,position)+'px';
            fade(ease(Math.abs(2*position-1)));
          },()=>{finish();bridge=null;});
        }
        bridge={indices,move,finish};move(i);
        return;
      }
      // A change of subject clears the outgoing frame before mounting the next.
      animate(190*opacity+1,t=>stageEl.style.opacity=opacity*Math.cos(t*Math.PI/2),()=>{
        mount();
        animate(320,t=>stageEl.style.opacity=Math.sin(t*Math.PI/2),()=>{if(demo&&hand!==demo.key) runDemo(demo);});
      });
      return;
    }
    displayed=i;
    const list=tracks(b),replace=list.some(v=>v.from>0&&!v.to);
    const from={...cur};
    // Keep an inspected reconstruction fixed while revealing its residual.
    if(forward && beat.inspect && handBefore===beat.inspect)target[beat.inspect]=from[beat.inspect];
    // The demonstrator or the user's hand owns this key for the entire move.
    const keys=Object.keys(target).filter(k=>k!==demo?.key && target[k]!==from[k]);
    if(instant) {cur=target;paint(list,1,false);stageEl.style.opacity=1;draw();return;}
    if(demo) runDemo(demo);
    const duration=beat.dur || (list.some(v=>v.el.classList.contains("sweep") && v.from!==v.to)?870:replace?630:440);
    function frame(t) {
      stageEl.style.opacity=opacity+(1-opacity)*ease(t);
      for (const k of keys) if(k!==hand)cur[k]=lerp(from[k],target[k],ease(t));
      paint(list,t,replace);
      if(keys.length || s.followLabels)draw();
    }
    animate(duration,frame);
  }
  function replay() {
    const at=idx;
    if(flat[at].b===0){go(at,{instant:true});return;}
    go(at-1,{instant:true});
    replayTimer=setTimeout(()=>go(at,{replay:true}),150);
  }
  function slideStart(si) { return flat.findIndex(f => f.s === si); }

  // ---------- chrome: scrubber, buttons, contents ----------
  function syncChrome() {
    const f = flat[idx], s = slides[f.s];
    navigation.update(idx);
    $('srdesc').textContent = s.title + (s.beats.length > 1 ? `, step ${f.b + 1} of ${s.beats.length}` : '');
    document.title = s.title===TALK_TITLE ? TALK_TITLE : s.title + ' · ' + TALK_TITLE;
    history.replaceState(null, '', `#${f.s + 1}.${f.b + 1}`);
  }
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function buildToc() {
    const body = $('tocBody'); const cs = flat[idx].s;
    body.innerHTML = modules.map(m => `<h3>${esc(m.title)}</h3><ol start="${m.slides[0] + 1}">${m.slides.map(si => `<li class="${si === cs ? 'cur' : ''}"><button data-s="${si}">${esc(slides[si].title)}</button></li>`).join('')}</ol>`).join('');
    body.querySelectorAll('button[data-s]').forEach(b => b.onclick = () => { $('tocDlg').close(); go(slideStart(+b.dataset.s), { instant: true }); });
  }
  function toggleToc() { const d = $('tocDlg'); if (d.open) d.close(); else { buildToc(); d.showModal(); } }

  // ---------- input ----------
  function onKey(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key;
    if (k === 'g' || k === 'G') { e.preventDefault(); toggleToc(); return; }
    if ($('tocDlg').open) return;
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
      if (flat.length && slideOn >= 0) draw();
    }
  }
  function start() {
    flat = [];
    slides.forEach((s, si) => s.beats.forEach((_, b) => flat.push({ s: si, b })));
    fit(); addEventListener('resize', fit);
    document.addEventListener('keydown', onKey);
    // Shared projection controls: yellow scrubber and chevrons; the forward chevron replays at the end.
    navigation = ProjectionControls.mount({ count: flat.length, goTo: i => go(i, { instant: document.activeElement?.closest(".projection-seek") || Math.abs(i - idx) !== 1 }), replayAtEnd: true });
    $('closeToc').onclick = () => $('tocDlg').close();
    let down = null;
    const st = stage();
    st.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('a,button,input,label,[data-i],.projection-navigation')) return;
      down = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    st.addEventListener('pointerup', e => {
      if (!down || down.id !== e.pointerId) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.4 * Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1));
      else if (Math.hypot(dx, dy) < 12) go(idx + 1);
    });
    reduced.addEventListener('change', () => go(idx, { instant: true }));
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
  return { module, add, start, redraw: () => { if (slideOn >= 0) draw(); }, go, h, svg, fmt, W, H, get slides() { return slides; }, get index() { return idx; }, get flat() { return flat; }, get cur() { return cur; } };
})();
