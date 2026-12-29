import { createRenderer } from './renderer.js?v=4';
import { createMotion } from './motion.js?v=2';

const art = document.querySelector('main');
const poster = document.querySelector('img');
const canvas = document.querySelector('canvas');
const W = 4096, H = 2652;
let playing = true;
let state = 'still', draw, driver, frame, previous, elapsed = 0, grip;
let cameraX = 0, cameraY = 0;

function layout() {
  const dpr = Math.max(1, devicePixelRatio);
  art.style.maxWidth = W/dpr + 'px';
  const width = Math.round(art.getBoundingClientRect().width*dpr);
  if (canvas.width !== width) {
    canvas.width = width;
    canvas.height = Math.round(width*H/W);
    if (state === 'ready') paint(0);
  }
}

function showStill(error) {
  state = 'unavailable';
  poster.src = 'Original.webp';
  cancelAnimationFrame(frame);
  canvas.classList.remove('live');
  draw = driver = null;
  console.warn('Showing the original Ember Halo illustration.', error);
}

function paint(delta) {
  try {
    elapsed = (elapsed + delta) % 1056;
    draw(driver.frame(elapsed, Math.min(delta,.1), cameraX, cameraY));
  } catch (error) {
    showStill(error);
  }
}

function tick(now) {
  if (!playing || document.hidden || state !== 'ready') return;
  if (!previous || now - previous >= 1000/30 - 1) {
    paint(previous ? (now-previous)/1000 : 0);
    previous = now;
  }
  frame = requestAnimationFrame(tick);
}

function playback() {
  cancelAnimationFrame(frame);
  previous = 0;
  if (state === 'unavailable') return;
  if (!playing || document.hidden) {
    release();
    centerCamera();
    return;
  }
  if (state === 'still') load().catch(showStill);
  else if (state === 'ready') frame = requestAnimationFrame(tick);
}

async function get(file) {
  const response = await fetch(file);
  if (!response.ok) throw Error(file + ' ' + response.status);
  return response;
}

async function decodeRig(response) {
  if (!response.ok) throw Error('Missing portrait geometry.');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const end = bytes.indexOf(10);
  const [rig, sizes] = JSON.parse(new TextDecoder().decode(bytes.subarray(0, end)));
  let cursor = end + 1;
  const fields = Object.entries(sizes);
  if (fields.reduce((sum, [, n]) => sum + n, cursor) !== bytes.length) throw Error('Incomplete portrait geometry.');

  for (const [key, n] of fields) {
    const stride = key === 'mesh' ? 96 : 4;
    const data = rig[key] = new Uint8Array(n);
    for (let column = 0; column < stride; ++column) {
      for (let i = column; i < n; i += stride) data[i] = bytes[cursor++];
    }
    if (key === 'mesh' || key === 'triangles') {
      // Accumulate raw words to preserve the exact bit patterns of the float32 vertices.
      const words = new Uint32Array(data.buffer);
      const step = stride / 4;
      for (let i = step; i < words.length; ++i) words[i] += words[i-step];
    } else {
      for (let i = 4; i < n; ++i) data[i] += data[i-4];
      for (let i = 0; i < n; i += 4) {
        data[i] += data[i+1];
        data[i+2] += data[i+1];
      }
    }
  }
  return rig;
}

function decodeTextures(source, atlas) {
  const w = 1024, h = 663;
  if (atlas.width !== w || atlas.height !== h*6) throw Error('Incomplete startup layers.');
  const sheet = document.createElement('canvas');
  sheet.width = w;
  sheet.height = h*6;
  const ctx = sheet.getContext('2d', {willReadFrequently:true});
  const tile = index => ctx.getImageData(0,index*h,w,h);
  ctx.drawImage(source,0,0,w,h);
  const base = tile(0).data;
  ctx.drawImage(atlas,0,0);
  const EmberLight = tile(0), actor = tile(1), closed = tile(2), mask = tile(3).data;
  const plate = tile(4), cuts = tile(5);
  sheet.width = sheet.height = 0;
  // Opaque tiles preserve color under transparent pixels. Decode difference bytes modulo 256.
  const light = new Uint8Array(EmberLight.data.buffer), figure = new Uint8Array(actor.data.buffer);
  for (let i=0; i<base.length; i+=4) {
    for (let j=i; j<i+3; j++) {
      light[j] += base[j];
      figure[j] += base[j];
    }
    light[i+3] = mask[i];
    figure[i+3] = mask[i+1];
    closed.data[i+3] = mask[i+2];
  }
  return { source, EmberLight, actor, closed, plate, cuts };
}

// actor.bin stores the gzipped RGBA difference from the opaque painting, including color under transparent pixels.
async function actorLayer(original, diff) {
  if (diff.length !== W*H) throw Error('Incomplete figure.');

  // Reconstruct a strip per frame so a full-size canvas read never stalls the animation.
  const buffer = document.createElement('canvas');
  buffer.width = W;
  buffer.height = 256;
  const ctx = buffer.getContext('2d', { willReadFrequently: true });
  for (let y = 0; y < H; y += buffer.height) {
    await new Promise(requestAnimationFrame);
    const rows = Math.min(buffer.height, H-y);
    ctx.drawImage(original, 0,y,W,rows, 0,0,W,rows);
    const pixels = new Uint32Array(ctx.getImageData(0,0,W,rows).data.buffer);
    const offset = y*W;
    for (let i=0; i<pixels.length; i++) diff[offset+i] ^= pixels[i];
  }
  buffer.width = buffer.height = 0;
  return new ImageData(new Uint8ClampedArray(diff.buffer), W, H);
}

async function layer(file) {
  const blob = await (await get(file)).blob();
  return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}

async function fullDetail(renderer) {
  async function figure() {
    const [source, delta] = await Promise.all([
      layer('Original.webp'),
      get('actor.bin').then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
    ]);
    try {
      renderer.upload('source', source);
      renderer.upload('actor', await actorLayer(source, new Uint32Array(delta)));
    } finally {
      source.close();
    }
  }
  async function replace(key, file) {
    const bitmap = await layer(file);
    try {
      renderer.upload(key, bitmap);
    } finally {
      bitmap.close();
    }
  }
  await Promise.all([
    figure(),
    replace('plate', 'plate.webp'), replace('cuts', 'cuts.webp'),
    replace('closed', 'closed.png'), replace('EmberLight', 'EmberLight.webp'),
    get('cloud.bin').then(r => r.arrayBuffer()).then(renderer.setCloud)
  ]);
  canvas.dataset.quality = 'full';
}

async function load() {
  state = 'loading';
  const startup = Promise.all([
    get('rig.bin').then(decodeRig),
    get('cloud-small.bin').then(r => r.arrayBuffer()),
    layer('layers.webp'), poster.decode()
  ]);
  const gl = canvas.getContext('webgl2', { alpha: false, depth: false, antialias: false });
  const [rig, splats, atlas] = await startup;
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < W || !window.DecompressionStream) {
    atlas.close();
    showStill('This browser does not support the live wallpaper.');
    return;
  }
  let textures;
  try {
    if (state === 'unavailable') return;
    textures = decodeTextures(poster, atlas);
  } finally {
    atlas.close();
  }
  const renderer = createRenderer(gl, rig, { ...textures, splats });
  draw = renderer.draw;
  driver = createMotion(rig);
  driver.press();
  draw(driver.frame(0,0));
  state = 'ready';
  canvas.classList.add('live');
  playback();
  requestAnimationFrame(() => {
    fullDetail(renderer).catch(error => console.warn('Keeping the available wallpaper detail.', error));
  });
}

function centerCamera() {
  cameraX = cameraY = 0;
}

function release() {
  if (grip) driver?.release();
  grip = null;
}

function point(e) {
  if (!e.isPrimary || !playing || (e.pointerType === 'touch' && !grip)) return;
  const box = art.getBoundingClientRect();
  const axis = t => Math.max(-1, Math.min(1, 2*t-1));
  cameraX = axis((e.clientX-box.left)/box.width);
  cameraY = axis((e.clientY-box.top)/box.height);
  if (!grip) return;
  const dx = e.clientX-grip.x, dy = e.clientY-grip.y;
  if (Math.hypot(dx,dy) < 4) return;
  const span = box.height*.24;
  driver.drag(Math.tanh(dx/span), Math.tanh(dy/span));
}

canvas.addEventListener('webglcontextlost', () => showStill('Graphics context lost.'));
canvas.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || !playing || state !== 'ready') return;
  canvas.setPointerCapture(e.pointerId);
  grip = {x:e.clientX, y:e.clientY};
  point(e);
  driver.press();
});
canvas.addEventListener('lostpointercapture', e => {
  release();
  if (e.pointerType !== 'mouse') centerCamera();
});
window.addEventListener('pointermove', point);
document.documentElement.addEventListener('pointerleave', centerCamera);
window.addEventListener('blur', () => { release(); centerCamera() });
window.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (e.key === ' ') {
    e.preventDefault();
    playing = !playing;
    playback();
  } else if (e.key === 'Enter' && playing) driver?.press();
});
document.addEventListener('visibilitychange', playback);
window.addEventListener('resize', layout);
layout();
playback();
