function drawCoverGraph(ctx, x, y, r, students) {
  const s = r / 330, u = r / 5, TAU = Math.PI * 2;
  const X = h => x + (h - 5) * u, Y = p => y - (p - 5) * u;
  const L = x - r, R = x + r, T = y - r, B = y + r;
  const teal = '#86d8ca', pink = '#efaacb', axis = '#bdbbc4';
  const line = (x1, y1, x2, y2, color, w) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w * s;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  // Exact segment of h + p = c inside the 0..10 square
  const diag = (c, color, w) => {
    const a = Math.max(0, c - 10), b = Math.min(10, c);
    line(X(a), Y(c - a), X(b), Y(c - b), color, w);
  };

  ctx.save();
  ctx.lineCap = 'butt';
  for (let i = 1; i <= 10; i++) {
    line(X(i), T, X(i), B, '#323237', 1.45);
    line(L, Y(i), R, Y(i), '#323237', 1.45);
  }
  ctx.setLineDash([11 * s, 9 * s]);
  diag(7, pink, 2);
  diag(11, teal, 2);
  ctx.setLineDash([]);
  diag(9, '#ffd54a', 3);
  line(L, T, L, B, axis, 2);
  line(L, B, R, B, axis, 2);

  // Ticks and numerals
  ctx.font = `400 ${24 * s}px "Fira Sans", sans-serif`;
  ctx.textBaseline = 'middle';
  for (let v = 0; v <= 10; v += 2) {
    line(X(v), B, X(v), B + 7 * s, axis, 1.4);
    line(L, Y(v), L - 7 * s, Y(v), axis, 1.4);
    ctx.fillStyle = axis;
    ctx.textAlign = 'center';
    ctx.fillText(String(v), X(v), B + 22 * s);
    ctx.textAlign = 'right';
    ctx.fillText(String(v), L - 23 * s, Y(v) + s);
  }

  // Axis labels
  ctx.font = `400 ${29 * s}px "Fira Sans", sans-serif`;
  ctx.fillStyle = '#f2f0e9';
  ctx.textAlign = 'center';
  ctx.fillText('Study hours', x, B + 57 * s);
  ctx.save();
  ctx.translate(L - 65 * s, y);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('Practice quiz points', 0, 0);
  ctx.restore();

  // Data marks, each centered exactly on its (h, p)
  const shape = (cx, cy, q, pass) => {
    ctx.beginPath();
    if (pass) ctx.arc(cx, cy, q, 0, TAU);
    else {
      const d = q * 1.18;
      ctx.moveTo(cx, cy - d);
      ctx.lineTo(cx + d, cy);
      ctx.lineTo(cx, cy + d);
      ctx.lineTo(cx - d, cy);
      ctx.closePath();
    }
  };
  for (const [h, p, pass] of students) {
    shape(X(h), Y(p), 12 * s, pass);
    ctx.fillStyle = pass ? teal : pink;
    ctx.fill();
  }
  ctx.restore();
}
