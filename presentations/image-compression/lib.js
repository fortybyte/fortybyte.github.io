'use strict';
// Shared evidence for every slide: the astronaut photo, its luminance, a real
// browser JPEG encoder, and the 8x8 DCT that JPEG uses.
const IMG = (() => {
  const N = 512;
  const A = window.ANALYSIS;
  let src = null, rgba = null, Y = null;
  const img = new Image();

  function load(cb) {
    img.onload = () => {
      src = document.createElement('canvas'); src.width = src.height = N;
      const g = src.getContext('2d'); g.drawImage(img, 0, 0);
      rgba = g.getImageData(0, 0, N, N).data;
      Y = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) Y[i] = .299 * rgba[4 * i] + .587 * rgba[4 * i + 1] + .114 * rgba[4 * i + 2];
      cb();
    };
    img.src = window.ASTRO_SRC;
  }

  // ---- real JPEG at quality q, encoded by this browser (libjpeg-style, 4:2:0)
  const jc = new Map(); let lastOk = null;
  function jpeg(q) {
    q = Math.max(1, Math.min(100, Math.round(q)));
    let e = jc.get(q);
    if (!e) {
      const url = src.toDataURL('image/jpeg', q / 100);
      const b64 = url.slice(url.indexOf(',') + 1);
      const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
      e = { q, bytes: b64.length * 3 / 4 - pad, img: new Image(), ok: false };
      e.img.onload = () => { e.ok = true; lastOk = e; TALK.redraw(); };
      e.img.src = url; jc.set(q, e);
    }
    return e;
  }
  // The image for q if decoded, else the most recent decoded one (never blank).
  function jpegImg(q) { const e = jpeg(q); return e.ok ? e : (lastOk || { img: src, bytes: 0, q: 100 }); }

  // ---- 8x8 DCT-II, orthonormal, as JPEG defines it
  const C = [];
  for (let u = 0; u < 8; u++) { C.push([]); for (let x = 0; x < 8; x++) C[u].push((u ? Math.sqrt(2 / 8) : Math.sqrt(1 / 8)) * Math.cos((2 * x + 1) * u * Math.PI / 16)); }
  function dct(b) { // b: 64 values, row-major
    const out = new Float64Array(64);
    for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) {
      let s = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) s += C[u][y] * C[v][x] * b[y * 8 + x];
      out[u * 8 + v] = s;
    }
    return out;
  }
  function idct(c, mask) {
    const out = new Float64Array(64);
    for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) {
      const k = c[u * 8 + v]; if (!k || (mask && !mask[u * 8 + v])) continue;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) out[y * 8 + x] += C[u][y] * C[v][x] * k;
    }
    return out;
  }
  const ZZ = [];
  for (let s = 0; s < 15; s++) {
    const d = [];
    for (let i = 0; i < 8; i++) { const j = s - i; if (j >= 0 && j < 8) d.push([i, j]); }
    if (s % 2 === 0) d.reverse();
    for (const [i, j] of d) ZZ.push(i * 8 + j);
  }
  // Standard luminance table (JPEG spec Annex K) and the IJG quality scaling.
  const Q50 = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
  function qtable(q) {
    q = Math.max(1, Math.min(100, Math.round(q)));
    const s = q < 50 ? 5000 / q : 200 - 2 * q;
    return Q50.map(v => Math.max(1, Math.min(255, Math.floor((v * s + 50) / 100))));
  }

  function block(y0, x0) { const b = new Float64Array(64); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) b[y * 8 + x] = Y[(y0 + y) * N + x0 + x]; return b; }
  const runBlock = () => block(A.block.y, A.block.x);

  // Draw 64 values as an 8x8 picture (grey) at x,y with cell size s.
  function drawBlock(g, vals, x, y, s, o = {}) {
    for (let i = 0; i < 64; i++) {
      const v = Math.max(0, Math.min(255, Math.round(vals[i] + (o.offset || 0))));
      g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + (i % 8) * s, y + Math.floor(i / 8) * s, s + .5, s + .5);
    }
  }
  // Draw 64 numbers on an 8x8 grid. o.fill(i,v) -> background or null; o.color(i,v) -> text colour.
  function drawNums(g, vals, x, y, s, o = {}) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `${o.size || 22}px "Fira Sans", Arial, sans-serif`;
    for (let i = 0; i < 64; i++) {
      const cx = x + (i % 8) * s, cy = y + Math.floor(i / 8) * s, v = vals[i];
      const bg = o.fill ? o.fill(i, v) : null;
      if (bg) { g.fillStyle = bg; g.fillRect(cx + 1, cy + 1, s - 2, s - 2); }
      g.fillStyle = o.color ? o.color(i, v) : '#f2f0e9';
      const t = o.fmt ? o.fmt(v, i) : String(Math.round(v)).replace('-', '−');
      if (t !== '') g.fillText(t, cx + s / 2, cy + s / 2 + 1);
    }
    g.strokeStyle = o.grid || '#3a3f43'; g.lineWidth = 1;
    for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(x + k * s, y); g.lineTo(x + k * s, y + 8 * s); g.stroke(); g.beginPath(); g.moveTo(x, y + k * s); g.lineTo(x + 8 * s, y + k * s); g.stroke(); }
  }
  const kb = n => (n / 1000).toFixed(n < 10000 ? 1 : 0) + ' KB';

  return {
    N, A, load, jpeg, jpegImg, dct, idct, ZZ, Q50, qtable, block, runBlock, drawBlock, drawNums, kb,
    get src() { return src; }, get Y() { return Y; }, get rgba() { return rgba; },
  };
})();
