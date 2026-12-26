function drawRSI(ctx, p, mark) {
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => 1 - Math.pow(1 - clamp(v), 3);
  p = clamp(p);
  const cx = 1010, cy = 430, R = 330, b = 0.146, step = 0.72, a0 = -0.15, N = 24;
  const polar = (u, k = 1) => {
    const a = a0 + u * step, r = R * Math.exp(-b * u * step) * k;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, r, a];
  };
  const glow = (x, y, r, alpha) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(217,119,87,${alpha})`);
    g.addColorStop(1, "rgba(217,119,87,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const baseAlpha=ctx.globalAlpha;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  glow(cx, cy, 390, 0.13 * ease(p));

  // Woven spiral filaments, growing outward from the seed
  const grow = ease(p / 0.72), inner = N - 1;
  for (let j = -4; j <= 4; j++) {
    ctx.beginPath();
    for (let n = 0; n <= 360; n++) {
      const u = inner - (inner * grow * n) / 360;
      const [x, y] = polar(u, 1 + j * 0.022 * Math.cos(u * 1.35));
      n ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = j ? "rgba(214,192,186,0.20)" : "rgba(217,119,87,0.75)";
    ctx.lineWidth = j ? 0.9 : 2;
    ctx.stroke();
  }

  // The return path: newest generation feeds back into the seed, loop left just open
  const P = [[cx + 322, cy - 154], [cx + 285, cy - 440], [cx - 150, cy - 420], [cx - 13, cy - 27]];
  const bez = (t, i) => {
    const s = 1 - t;
    return s * s * s * P[0][i] + 3 * s * s * t * P[1][i] + 3 * s * t * t * P[2][i] + t * t * t * P[3][i];
  };
  const back = ease((p - 0.55) / 0.4), M = 120;
  for (let n = 0; n < M * back; n++) {
    const t = n / M, u = Math.min((n + 1) / M, back);
    ctx.beginPath();
    ctx.moveTo(bez(t, 0), bez(t, 1));
    ctx.lineTo(bez(u, 0), bez(u, 1));
    ctx.strokeStyle = `rgb(${217 + 30 * t},${119 + 105 * t},${87 + 115 * t})`;
    ctx.lineWidth = 9 - 6.5 * t;
    ctx.stroke();
  }
  if (back > 0.02) {
    const x = bez(back, 0), y = bez(back, 1);
    const angle = Math.atan2(y - bez(back - 0.015, 1), x - bez(back - 0.015, 0));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-13, -9);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-13, 9);
    ctx.closePath();
    ctx.fillStyle = "#F7E0CA";
    ctx.fill();
    ctx.restore();
  }

  // Self-similar generations, small to large
  for (let i = N - 1; i >= 0; i--) {
    const q = ease((p - ((N - 1 - i) / N) * 0.6) / 0.18);
    if (!q) continue;
    const [x, y, r, a] = polar(i), size = r * 0.56;
    glow(x, y, size * 0.82, 0.2 * q);
    ctx.save();
    ctx.globalAlpha = baseAlpha*q;
    ctx.translate(x, y);
    ctx.rotate((a - a0) * 0.22 - (1 - q) * 0.8);
    mark(0, 0, size * (0.6 + 0.4 * q));
    ctx.restore();
  }
  const seed = ease((p - 0.85) / 0.15);
  glow(cx, cy, 48, 0.65 * seed);
  mark(cx, cy, 10 + 14 * seed);

  ctx.globalAlpha = baseAlpha*ease(p / 0.35);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '600 156px "Fira Sans", sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("RSI", 180, cy);
  ctx.restore();
}
