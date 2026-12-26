'use strict';

(() => {
  const TAU = Math.PI * 2, IVORY = '#F2F0E9';
  const clamp = v => Math.max(0, Math.min(1, v));
  function examQuery(g, x, y, r, alpha = 1) {
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    const rim = Math.max(1.8, r * 0.045);
    g.fillStyle = '#08070A';
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.strokeStyle = IVORY;
    g.lineWidth = rim;
    g.beginPath(); g.arc(0, 0, r - rim / 2, 0, TAU); g.stroke();
    const detail = clamp((r - 35) / 65);
    if (detail > 0) {
      g.save();
      g.globalAlpha *= detail * 0.45;
      g.lineWidth = 1.2;
      g.beginPath(); g.arc(0, 0, r * 0.85, 0, TAU); g.stroke();
      g.restore();
    }
    g.lineWidth = Math.max(2, r * 0.14);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-0.25 * r, -0.22 * r);
    g.bezierCurveTo(-0.24 * r, -0.57 * r, 0.29 * r, -0.57 * r, 0.28 * r, -0.23 * r);
    g.bezierCurveTo(0.28 * r, -0.01 * r, 0, 0, 0, 0.19 * r);
    g.stroke();
    g.fillStyle = IVORY;
    g.beginPath(); g.arc(0, 0.45 * r, Math.max(1.4, r * 0.09), 0, TAU); g.fill();
    g.restore();
  }

  globalThis.examQuery = examQuery;
})();

(() => {
  const PAPER = '#F2F0E9', SOFT = '#BDBBB5', PASS = '#86D8CA', FAIL = '#F5A5CD';
  const clamp = v => Math.max(0, Math.min(1, v));
  const mix = (a, b, p) => a + (b - a) * p;
  const X = h => 150 + 62 * h, Y = q => 758 - 62 * q;

  function layer(g, alpha, draw) {
    g.save();
    g.globalAlpha *= clamp(alpha);
    draw();
    g.restore();
  }
  function text(g, s, x, y, size = 30, color = PAPER, weight = 400, align = 'left') {
    g.font = `${weight} ${size}px "Fira Sans", sans-serif`;
    g.fillStyle = color;
    g.textAlign = align;
    g.textBaseline = 'alphabetic';
    g.fillText(s, x, y);
  }
  function line(g, x1, y1, x2, y2, color, width = 2) {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }
  function mark(g, x, y, r, pass) {
    g.beginPath();
    if (pass) g.arc(x, y, r, 0, Math.PI * 2);
    else g.rect(x - r * .9, y - r * .9, r * 1.8, r * 1.8);
    g.fillStyle = pass ? PASS : FAIL;
    g.fill();
  }

  function examMap(g, f, alpha = 1, dim = 0, quietRadius = 8) {
    layer(g, alpha, () => {
      line(g, 150, 758, 770, 758, SOFT, 1.5);
      line(g, 150, 758, 150, 138, SOFT, 1.5);
      for (let v = 0; v <= 10; v += 2) {
        line(g, X(v), 758, X(v), 763, SOFT, 1.5);
        line(g, 145, Y(v), 150, Y(v), SOFT, 1.5);
        text(g, String(v), X(v), 806, 30, SOFT, 400, 'center');
        text(g, String(v), 122, Y(v) + 10, 30, SOFT, 400, 'right');
      }
      text(g, 'Hours studied', 460, 836, 30, PAPER, 400, 'center');
      text(g, 'Practice quiz (out of 10)', 75, 87);
      mark(g, 598, 77, 13, 1);
      text(g, 'Pass', 621, 87);
      mark(g, 723, 77, 13, 0);
      text(g, 'Fail', 746, 87);
      layer(g, 1 - .5 * dim, () => f.points.forEach(p => mark(g, p.x, p.y, mix(15, quietRadius, dim), p.pass)));
    });
  }

  globalThis.examMap=examMap;
})();


function drawExam(g, t, ui) {
  if (t >= 5.30) return drawCost(g,t,ui);
  if (t >= 3.35) return drawKStudy(g,t,ui);
  const f = ui.exam, q = f.q, k = f.k;
  const IV = '#F2F0E9', SI = '#BDBBB5', GO = '#FFD54A', PA = '#86D8CA', FA = '#F5A5CD';
  const seg = (a, b) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const num = v => String(+v.toFixed(2));
  const font = (size, weight = 400) => `${weight} ${size}px "Fira Sans"`;

  function text(s, x, y, size, color, a = 1, weight = 400, align = 'center') {
    if (a <= 0) return;
    g.save();
    g.globalAlpha *= a;
    g.font = font(size, weight);
    g.fillStyle = color;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(s, x, y);
    g.restore();
  }
  function line(a, b, p, color, width, alpha, dash = []) {
    if (p <= 0 || alpha <= 0) return;
    g.save();
    g.globalAlpha *= alpha;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(a.x + (b.x - a.x) * p, a.y + (b.y - a.y) * p);
    g.stroke();
    g.restore();
  }
  function mark(p, x, y, r, a) {
    if (a <= 0) return;
    g.save();
    g.globalAlpha *= a;
    g.fillStyle = p.pass ? PA : FA;
    g.beginPath();
    if (p.pass) g.arc(x, y, r, 0, Math.PI * 2);
    else g.rect(x - r, y - r, r * 2, r * 2);
    g.fill();
    g.restore();
  }

  g.save();
  g.fillStyle = '#111111';
  g.fillRect(0, 0, 1600, 900);
  const visible = 1 - seg(3, 3.35);
  examMap(g, f, 1, seg(.05, .35) * visible);

  const title = 1 - seg(0, .3);
  if (title > 0) {
    g.save();
    g.font = font(92, 600);
    const left = 1205 - g.measureText('k-Nearest').width / 2;
    const kw = g.measureText('k').width;
    g.restore();
    text('k', left, 390, 92, GO, title, 600, 'left');
    text('-Nearest', left + kw, 390, 92, IV, title, 600, 'left');
    text('Neighbors', 1205, 500, 92, IV, title, 600);
  }

  const tri = 1 - seg(1, 1.3), p = f.rank[1];
  if (t > .3 && tri > 0) {
    const occupied = c => f.points.some(d => Math.hypot(d.x - c.x, d.y - c.y) < 20);
    let c = { x: q.x, y: p.y };
    if (occupied(c)) c = { x: p.x, y: q.y };
    const below = c.y === p.y;
    const h = below ? p : q, v = below ? q : p;
    line(h, c, seg(.3, .52), SI, 3, tri * .8, [9, 9]);
    line(c, v, seg(.45, .66), SI, 3, tri * .8, [9, 9]);
    line(p, q, seg(.6, .82), GO, 6, tri);
    mark(p, p.x, p.y, 15, tri * seg(.3, .5));

    function legLabel(a, b, other, value) {
      const flat = Math.abs(a.y - b.y) < 1;
      const out = Math.sign(flat ? a.y - other.y : a.x - other.x) || 1;
      let best, score = -1;
      for (const side of [out, -out]) for (const u of [.5, .32, .68]) {
        const x = a.x + (b.x - a.x) * u + (flat ? 0 : side * 30);
        const y = a.y + (b.y - a.y) * u + (flat ? side * 30 : 0);
        const s = Math.min(34, ...f.points.concat(q).map(d => Math.hypot(d.x - x, d.y - y)));
        if (s > score) { score = s; best = { x, y }; }
      }
      text(num(value), best.x, best.y, 34, IV, tri * seg(.6, .82), 600);
    }
    legLabel(h, c, v, Math.abs(q.hours - p.hours));
    legLabel(c, v, h, Math.abs(q.quiz - p.quiz));

    text('Measure each distance', 1205, 210, 52, IV, tri * seg(.35, .55), 600);
    const coords = tri * seg(.6, .8), math = tri * seg(.75, 1);
    if (coords > 0) ui.tex(`(${num(q.hours)},${num(q.quiz)})\\quad\\text{and}\\quad(${num(p.hours)},${num(p.quiz)})`, 1205, 375, 40, coords);
    if (math > 0) ui.tex(`d=\\sqrt{(${num(q.hours)}-${num(p.hours)})^2+(${num(q.quiz)}-${num(p.quiz)})^2}=\\sqrt{${num(p.d2)}}\\approx ${num(Math.sqrt(p.d2))}`, 1205, 500, 36, math);
  }

  g.save();
  g.globalAlpha *= visible;
  const voters = f.rank.slice(0, k);
  if (t > 1.32) {
    const radius = 62 * Math.sqrt(voters[k - 1].d2) * seg(1.32, 1.72);
    g.save();
    g.beginPath();
    g.rect(150, 138, 620, 620);
    g.clip();
    g.strokeStyle = GO;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(q.x, q.y, radius, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    voters.forEach((d, i) => line(q, d, seg(1.55 + i * .08, 1.75 + i * .08), GO, 3, 1));
    voters.forEach((d, i) => mark(d, d.x, d.y, 15, seg(1.6 + i * .08, 1.75 + i * .08)));
  }

  text(`Take the ${k} nearest`, 1205, 150, 52, IV, seg(1.35, 1.6) * (1 - seg(2, 2.35)), 600);
  text('Vote by majority', 1205, 150, 52, IV, seg(2.4, 2.65), 600);

  const head = seg(1.5, 1.7);
  [['Exam', 940], ['Hours', 1075], ['Quiz', 1225], ['Distance', 1420]].forEach(([s, x]) =>
    text(s, x, 240, 30, SI, head));
  f.rank.slice(0, 5).forEach((d, i) => {
    const on = i < k, y = 307 + i * 62 + (on ? 0 : 28);
    const a = seg(1.6 + i * .05, 1.8 + i * .05) * (on ? 1 : .65);
    const color = on ? IV : SI, weight = on ? 600 : 400;
    mark(d, 940, y, 14, a);
    text(num(d.hours), 1075, y, 36, color, a, weight);
    text(num(d.quiz), 1225, y, 36, color, a, weight);
    text(num(Math.sqrt(d.d2)), 1420, y, 36, on ? GO : SI, a, weight);
  });

  const vote = seg(2.65, 2.9);
  if (vote > 0) {
    const yes = f.passed, no = f.failed;
    const result = yes === no ? ['tie', IV] : yes > no ? ['predict pass', PA] : ['predict fail', FA];
    const parts = [[`${yes} pass`, PA], ['   ', IV], [`${no} fail`, FA], ['  →  ', IV], result];
    g.save();
    g.font = font(42, 600);
    const widths = parts.map(s => g.measureText(s[0]).width);
    g.restore();
    let x = 1205 - widths.reduce((a, b) => a + b, 0) / 2;
    parts.forEach(([s, color], i) => {
      text(s, x, 660, 42, color, vote, 600, 'left');
      x += widths[i];
    });
  }
  g.restore();
  examQuery(g, q.x, q.y, f.points.some(d => Math.hypot(d.x - q.x, d.y - q.y) < 39) ? 11 : 24, 1);
  const control = seg(2.75, 3) * visible;
  if (control > 0) ui.choice('examK', [1, 3, 5], ['k = 1', 'k = 3', 'k = 5'], k, 1205, 755, 450, control);
  g.restore();
}

/* Direction A, "Voter ribbon": a gold reach circle on the map feeds four aligned rows of voter shapes, which then become per-person error tallies.
   Direction B, "Ballot orbit": voters lift off the map into rings around each k, then settle into error dials.
   Chosen: A. The data stays still, rows compare directly, and prediction (voters) looks unlike validation (dots and crosses). */
function drawKStudy(g, t, ui) {
  const f = ui.exam, ys = [305, 425, 545, 665];
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const u = t - 4;
  const exit = 1 - ease((t - 5) / .30);
  const enter = ease((t - 3.35) / 0.65) * exit;
  const out = 1 - ease(u / 0.35);
  const first = enter * out;
  const second = ease((u - 0.4) / 0.25) * exit;
  const sweep = clamp((u - 0.69) / 0.29);
  const mask = ease((u - 0.4) / 0.1) * (1 - ease((u - 0.64) / 0.08));
  const reveal = id => clamp(sweep * 18 - id);
  const tone = pass => pass ? '#86D8CA' : '#F5A5CD';

  const text = (s, x, y, color, size = 32, weight = 600, align = 'left') => {
    g.font = `${weight} ${size}px "Fira Sans", sans-serif`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(s, x, y);
  };
  const shape = (x, y, pass, r) => {
    g.fillStyle = tone(pass);
    g.beginPath();
    if (pass) g.arc(x, y, r, 0, Math.PI * 2);
    else g.rect(x - r, y - r, r * 2, r * 2);
    g.fill();
  };
  const ring = (x, y, r, color, width) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.stroke();
  };

  g.save();
  g.fillStyle = '#111111';
  g.fillRect(0, 0, 1600, 900);
  g.save();

  examMap(g, f, 1, first, ui.pick===15 ? 3.5 : 8);
  g.restore();

  if (first > 0) {
    const voters = f.rank.slice(0, ui.pick);
    g.save();
    g.globalAlpha = first;
    g.save();
    g.beginPath();
    g.rect(150, 138, 620, 620);
    g.clip();
    ring(f.q.x, f.q.y, Math.sqrt(f.rank[ui.pick - 1].d2) * 62, '#FFD54A', 4);
    g.restore();
    voters.forEach(p => shape(p.x, p.y, p.pass, 12));

    text('k = number of voters', 860, 170, '#F2F0E9', 40);
    ui.rows.forEach((row, j) => {
      const selected = row.k === ui.pick, y = ys[j];
      g.globalAlpha = first * (selected ? 1 : 0.86);
      f.rank.slice(0, row.k).forEach((p, i) => shape(1042 + i * 20, y, p.pass, 8.5));
      const margin = `${Math.max(row.passed,row.failed)}–${Math.min(row.passed,row.failed)}`;
      text(`${row.prediction}  ${margin}`, 1365, y, tone(row.prediction === 'Pass'));
    });
    g.restore();
  }

  if (out > 0) {
    g.save();
    g.globalAlpha = out;
    examQuery(g, f.q.x, f.q.y, 24, 1);
    g.restore();
  }

  if (second > 0) {
    g.save();
    g.globalAlpha = second;
    text('Leave-one-out errors', 860, 155, '#F2F0E9', 44);

    ui.rows.forEach((row, j) => {
      const selected = row.k === ui.pick, y = ys[j];
      const alpha = second;
      for (let id = 0; id < f.points.length; id++) {
        const x = 1042 + id * 20, shown = reveal(id);
        const wrong = row.errors.includes(id);
        g.globalAlpha = alpha * (wrong ? 1 - shown : 1);
        g.fillStyle = '#BDBBB5';
        g.beginPath();
        g.arc(x, y, 3, 0, Math.PI * 2);
        g.fill();
        if (wrong) {
          g.globalAlpha = alpha * shown;
          g.strokeStyle = '#FF827C';
          g.lineWidth = 3.5;
          g.beginPath();
          g.moveTo(x - 7, y - 7);
          g.lineTo(x + 7, y + 7);
          g.moveTo(x + 7, y - 7);
          g.lineTo(x - 7, y + 7);
          g.stroke();
        }
      }
      g.globalAlpha = alpha * ease((sweep - 0.8) / 0.2);
      text(`${row.errors.length} / ${f.points.length}`, 1514, y, '#F2F0E9', 32, 600, 'right');
      if (selected) {
        g.globalAlpha = second;
        row.errors.forEach(id => {
          const p = f.points.find(q => q.id === id);
          g.globalAlpha = second * reveal(id);
          ring(p.x, p.y, 18, '#FF827C', 3.5);
        });
      }
    });
    g.restore();
  }

  if (mask > 0) {
    const held = f.points.find(p => p.id === 0);
    g.save();
    g.globalAlpha = mask;
    g.fillStyle = '#111111';
    g.beginPath();
    g.arc(held.x, held.y, 21, 0, Math.PI * 2);
    g.fill();
    examQuery(g, held.x, held.y, 20, 1);
    g.restore();
  }

  if (enter > 0) {
    ui.choice('studyK', [1, 3, 5, 15], ['k = 1', 'k = 3', 'k = 5', 'k = 15'], ui.pick, 940, ys, 146, enter);
  }
  g.restore();
}



function drawCost(g, t, ui) {
  const f = ui.exam, n = f.points.length, d = ui.d;
  const white = '#F2F0E9', silver = '#BDBBB5', gold = '#FFD54A';
  const ramp = (a, b) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const pos = p => [p.x, p.y];
  const q = pos(f.q), voters = f.rank.slice(0, f.k);

  function text(s, x, y, size, a, color = white, weight = 400, align = 'left') {
    if (a <= 0) return;
    g.save();
    g.globalAlpha = a;
    g.fillStyle = color;
    g.font = `${weight} ${size}px "Fira Sans"`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(s, x, y);
    g.restore();
  }
  function math(s, x, y, size, a) {
    if (a <= 0) return;
    g.save();
    g.fillStyle = g.strokeStyle = white;
    ui.tex(s, x, y, size, a);
    g.restore();
  }
  function line(a, b, alpha, width = 4, color = gold) {
    if (alpha <= 0) return;
    g.save();
    g.globalAlpha = alpha;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.stroke();
    g.restore();
  }
  function mark([x, y], pass, r, a, ring) {
    if (a <= 0) return;
    g.save();
    g.globalAlpha = a;
    g.fillStyle = pass ? '#86D8CA' : '#F5A5CD';
    g.beginPath();
    if (pass) g.arc(x, y, r, 0, Math.PI * 2);
    else g.rect(x - r, y - r, 2 * r, 2 * r);
    g.fill();
    if (ring) {
      g.strokeStyle = gold;
      g.lineWidth = 4;
      g.stroke();
    }
    g.restore();
  }
  function neighbors(grow, a) {
    if (a <= 0) return;
    for (const p of voters) {
      const z = pos(p);
      line(q, [q[0] + (z[0] - q[0]) * grow, q[1] + (z[1] - q[1]) * grow], a);
    }
    for (const p of voters) mark(pos(p), p.pass, 14, a, true);
  }
  function voteRow(y, a) {
    if (a <= 0) return;
    math(`k=${f.k}`, 945, y, 38, a);
    voters.forEach((p, i) => mark([1055 + i * 58, y], p.pass, 17, a));
    line([1232, y], [1310, y], a, 3, silver);
    line([1295, y - 12], [1310, y], a, 3, silver);
    line([1295, y + 12], [1310, y], a, 3, silver);
    text(f.prediction, 1350, y, 44, a, white, 600);
  }

  g.save();
  g.fillStyle = '#111111';
  g.fillRect(0, 0, 1600, 900);
  g.save();
  examMap(g, f, 1, ramp(5.30, 5.55));
  g.restore();

  const leave = 1 - ramp(6.02, 6.18);
  neighbors(ramp(5.43, 5.78), ramp(5.43, 5.58) * leave);

  const scan = Math.max(0, Math.min(1, (t - 6.19) / 0.60));
  const scanA = ramp(6.18, 6.20) * (1 - ramp(6.79, 6.84));
  if (scanA > 0 && n) {
    const u = scan * n, i = Math.min(n - 1, Math.floor(u)), part = u - i;
    const move = Math.min(1, part / 0.7);
    const from = i ? pos(f.points[i - 1]) : q, to = pos(f.points[i]);
    const tip = from.map((v, j) => v + (to[j] - v) * move);
    line(q, tip, scanA);
    f.points.forEach((p, j) => {
      if (j < i || (j === i && move === 1)) mark(pos(p), p.pass, 11, scanA);
    });
  }
  neighbors(1, ramp(6.84, 6.90));

  g.save();
  examQuery(g, f.q.x, f.q.y, 24, ramp(5.30,5.43));
  g.restore();

  const memory = ramp(5.55, 5.88) * leave;
  if (memory > 0) {
    text('Lazy learning', 1197, 165, 64, memory, white, 600, 'center');
    math(`n=${n}`, 1000, 280, 44, memory);
    text('examples', 1110, 280, 36, memory);
    math(`d=${d}`, 1000, 350, 44, memory);
    text('features', 1110, 350, 36, memory);
    text('Fitted weights', 920, 450, 36, memory, silver);
    math('0', 1390, 450, 44, memory);
    text('Storage', 920, 525, 36, memory, silver);
    math('O(nd)', 1390, 525, 44, memory);
    voteRow(635, memory);
    g.save();
    ui.choice('memory', [1, 0], ['Keep (2, 5)', 'Omit (2, 5)'], ui.keep, 1200, 742, 500, memory);
    g.restore();
  }

  const cost = ramp(6.2, 6.35), sort = ramp(6.75, 6.85), vote = ramp(6.88, 7);
  if (cost > 0) {
    text('Time per query', 1197, 160, 52, cost, white, 600, 'center');
    text('Distances', 900, 275, 40, cost, white, 600);
    math('O(nd)', 1400, 275, 42, cost);
    math(`${n}\\times ${d}=${n * d}`, 1000, 338, 36, cost);
    text('feature differences', 1115, 338, 32, cost, silver);
    text('Full sort (optional)', 900, 455, 40, sort, white, 600);
    math('O(n\\log n)', 1400, 455, 42, sort);
    text(`${n} distances`, 900, 518, 32, sort, silver);
    text('Vote', 900, 635, 40, vote, white, 600);
    math('O(k)', 1400, 635, 42, vote);
    voteRow(710, vote);
  }
  g.restore();
}
