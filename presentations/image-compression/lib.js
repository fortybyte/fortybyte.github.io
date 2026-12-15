'use strict';

const IMG = (() => {
  const N = 512;
  const A = {rawBytes:3*N*N,block:{x:176,y:112}};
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

  const caches=new WeakMap();
  function jpegSize(url) {
    const len=url.length-url.indexOf(',')-1;
    return len*3/4-(url.endsWith('==')?2:url.endsWith('=')?1:0);
  }
  function jpeg(q,source=src) {
    if(!caches.has(source))caches.set(source,new Map());
    const jc=caches.get(source);
    q = Math.max(1, Math.min(100, Math.round(q)));
    let e = jc.get(q);
    if (!e) {
      const url = source.toDataURL('image/jpeg', q / 100);
      e = { q, bytes: jpegSize(url), img: new Image(), ok: false };
      e.img.onload = () => {
        e.ok = true;
        if(e.requested){jc.lastOk=e;TALK.redraw();}
      };
      e.img.src = url; jc.set(q, e);
    }
    return e;
  }

  function jpegImg(q,source=src) {
    const e=jpeg(q,source),jc=caches.get(source);
    if(e.ok)return jc.lastOk=e;
    e.requested=true;
    return jc.lastOk || {img:source,bytes:0,q:100};
  }

  const C = [];
  for (let u = 0; u < 8; u++) { C.push([]); for (let x = 0; x < 8; x++) C[u].push((u ? Math.sqrt(2 / 8) : Math.sqrt(1 / 8)) * Math.cos((2 * x + 1) * u * Math.PI / 16)); }
  function dct(b) {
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

  const Q50 = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
  function qtable(q) {
    q = Math.max(1, Math.min(100, Math.round(q)));
    const s = q < 50 ? Math.floor(5000 / q) : 200 - 2 * q;
    return Q50.map(v => Math.max(1, Math.min(255, Math.floor((v * s + 50) / 100))));
  }

  function block(y0, x0) { const b = new Float64Array(64); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) b[y * 8 + x] = Y[(y0 + y) * N + x0 + x]; return b; }
  const runBlock = () => block(A.block.y, A.block.x);

  function drawBlock(g, vals, x, y, s, o = {}) {
    for (let i = 0; i < 64; i++) {
      const v = Math.max(0, Math.min(255, Math.round(vals[i] + (o.offset || 0))));
      g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + (i % 8) * s, y + Math.floor(i / 8) * s, s + .5, s + .5);
    }
  }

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
  const kb = n => (n / 1000).toFixed(n < 10000 ? 1 : 0) + ' kB';

  return {
    N, A, load, jpeg, jpegSize, jpegImg, dct, idct, ZZ, Q50, qtable, block, runBlock, drawBlock, drawNums, kb,
    get src() { return src; }, get Y() { return Y; }, get rgba() { return rgba; },
  };
})();
