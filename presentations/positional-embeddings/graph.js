'use strict';
function mountGraph(stage) {
  const defaults = {
    scaled: ['Normalized position (p/L)', .08, .23],
    learned: ['Learned absolute embeddings', .20, .66],
    sinusoidal: ['Sinusoidal PE', .37, .81],
    alibi: ['ALiBi (linear distance bias)', .65, .58],
    rope: ['Rotary embeddings (RoPE)', .83, .84]
  };
  const graph = document.createElement('figure');
  graph.hidden = true;
  graph.className = 'pe-graph';
  graph.setAttribute('aria-labelledby', 'pe-title');
  graph.innerHTML = `
    <figcaption id="pe-title" class="ch">My estimates for short sequences</figcaption>
    <p id="pe-keys" class="pe-keys">Drag or use arrows. Esc to finish.</p>
    <div class="pe-plot">
      <svg viewBox="0 0 1200 480" aria-hidden="true">
        <path class="pe-guides" d="M300 0V522 M600 0V522 M900 0V522 M-42 120H1200 M-42 240H1200 M-42 360H1200"/>
        <path class="pe-axes" d="M-42 -36V522H1242 M-55 -18L-42 -36L-29 -18 M1224 509L1242 522L1224 535"/>
        <text x="600" y="585">Implementation difficulty</text>
        <text transform="translate(-159 240) rotate(-90)">Effectiveness</text>
        <path class="pe-leaders"/>
        <path class="pe-trail"/>
      </svg>
    </div>
    <button type="button" class="pe-reset" hidden>Reset</button>
    <span class="pe-status" role="status"></span>`;
  stage.append(graph);
  const plot = graph.querySelector('.pe-plot');
  const leaders = graph.querySelector('.pe-leaders');
  const status = graph.querySelector('.pe-status');
  const reset = graph.querySelector('.pe-reset');
  const points = Object.entries(defaults).map(([method, [name, x, y]]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pe-point';
    button.dataset.method = method;
    button.setAttribute('aria-describedby', 'pe-keys');
    const label = document.createElement('span');
    label.className = 'pe-label';
    label.textContent = name;
    button.append(label);
    plot.append(button);
    return {name, x, y, button, label, start: [x, y]};
  });

  const trail = graph.querySelector('.pe-trail');
  const chosen = points.find(p => p.button.dataset.method === 'sinusoidal');
  const bound = n => Math.max(0, Math.min(1, n));
  const level = n => ['very low', 'low', 'moderate', 'high', 'very high'][Math.round(n * 4)];
  const describe = p => `${p.name}. Implementation difficulty ${level(p.x)}. Estimated effectiveness ${level(p.y)}.`;

  function draw() {
    trail.setAttribute('d', '');
    chosen.button.style.removeProperty('--dot');
    reset.hidden = graph.inert || points.every(p => Math.abs(p.x - p.start[0]) < 1e-6 && Math.abs(p.y - p.start[1]) < 1e-6);
    const width = plot.clientWidth, height = plot.clientHeight;
    const marks = points.map(p => ({x: p.x * width, y: (1 - p.y) * height, w: 30, h: 30}));
    const sizes = points.map(({label}) => ({w: label.offsetWidth / 2, h: label.offsetHeight / 2}));
    // The axes extend 42 px beyond the draggable area. Keep at least 24 px clear.
    const gutter = 18;
    const occupied = [...marks];
    let lines = '';
    points.forEach(({button, label}, i) => {
      const {x, y} = marks[i];
      const {w, h} = sizes[i];
      const xs = [x, ...occupied.flatMap(b => [b.x - b.w - w - 10, b.x + b.w + w + 10])];
      const ys = [y, ...occupied.flatMap(b => [b.y + b.h + h + 10, b.y - b.h - h - 10])];
      let best = Infinity, cx, cy;
      for (const a of xs) for (const b of ys) {
        if (a < w - gutter || a > width - w + gutter || b < 0 || b > height) continue;
        if (occupied.some(r => Math.abs(a-r.x) < w+r.w+8 && Math.abs(b-r.y) < h+r.h+8)) continue;
        const distance = Math.max(0, Math.abs(a-x)-w) ** 2 + (b-y) ** 2;
        if (distance < best) { best = distance; cx = a; cy = b; }
      }
      occupied.push({x: cx, y: cy, w, h});
      if (best > 41 ** 2) {
        const edge = Math.max(cx - w, Math.min(x, cx + w));
        lines += `M${x} ${y}L${edge} ${cy}`;
      }
      button.style.left = x + 'px';
      button.style.top = y + 'px';
      button.setAttribute('aria-label', describe(points[i]));
      label.style.left = 30 + cx - x + 'px';
      label.style.top = 30 + cy - y + 'px';
    });
    leaders.setAttribute('d', lines);
  }

  let drag;
  function release() {
    if (!drag) return;
    const {point, id} = drag;
    drag = null;
    if (point.button.hasPointerCapture(id)) point.button.releasePointerCapture(id);
    status.textContent = describe(point);
  }
  function place(point, x, y) {
    point.x = bound(x);
    point.y = bound(y);
    draw();
  }
  const arrows = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]};
  for (const point of points) {
    const {button} = point;
    button.onpointerdown = e => {
      e.stopPropagation();
      if (drag || e.button !== 0) return;
      button.focus({preventScroll: true});
      button.setPointerCapture(e.pointerId);
      drag = {point, id: e.pointerId, x: point.x, y: point.y, px: e.clientX, py: e.clientY};
    };
    button.onpointermove = e => {
      if (e.pointerId !== drag?.id) return;
      const {width, height} = plot.getBoundingClientRect();
      place(point, drag.x + (e.clientX-drag.px)/width, drag.y - (e.clientY-drag.py)/height);
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = e => {
      e.stopPropagation();
      if (e.pointerId === drag?.id) release();
    };
    button.onkeydown = e => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Escape') { release(); button.blur(); return; }
      const step = arrows[e.key];
      if (!step) return;
      e.preventDefault();
      e.stopPropagation();
      place(point, point.x + step[0] * .04, point.y + step[1] * .04);
      status.textContent = describe(point);
    };
  }
  reset.onclick = () => {
    release();
    for (const p of points) [p.x, p.y] = p.start;
    draw();
    status.textContent = 'Original estimates restored.';
  };
  document.fonts.ready.then(() => { if (!graph.hidden) draw(); });
  return {
    // Slide sinusoidal PE toward zero difficulty from wherever the class left it.
    shift(k) {
      const start = chosen.x, end = Math.min(start, .05);
      const spots = x => {
        chosen.x = x;
        draw();
        return points.map(({label}) => [parseFloat(label.style.left), parseFloat(label.style.top)]);
      };
      const after = spots(end), lines = leaders.getAttribute('d'), before = spots(start);
      if (!k || start === end) return;
      leaders.setAttribute('d', k === 1 ? lines : '');
      // The label rises over its dot before it changes sides.
      const across = smooth(ramp(k, .2, .8)), lift = 46 * smooth(ramp(k, 0, .2)) * (1 - smooth(ramp(k, .8, 1)));
      points.forEach((p, i) => {
        p.label.style.left = mix(before[i][0], after[i][0], across) + 'px';
        p.label.style.top = mix(before[i][1], after[i][1], across) - (p === chosen ? lift : 0) + 'px';
      });
      const width = plot.clientWidth, y = (1 - chosen.y) * plot.clientHeight, x = mix(start, end, k) * width;
      chosen.button.style.left = x + 'px';
      chosen.button.style.setProperty('--dot', `color-mix(in srgb, var(--projection-yellow) ${100 * k}%, var(--projection-cool))`);
      if (start * width - x > 34) trail.setAttribute('d', `M${start * width + 10} ${y}a10 10 0 1 0 -20 0a10 10 0 1 0 20 0`);
    },
    show(visible, locked = false) {
      graph.inert = locked;
      if (!visible) {
        release();
        if (graph.contains(document.activeElement)) document.activeElement.blur();
      }
      graph.hidden = !visible;
      if (visible) draw();
    }
  };
}
