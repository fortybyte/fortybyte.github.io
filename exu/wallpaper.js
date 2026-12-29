const art = document.querySelector('main');
const poster = document.querySelector('img');
const canvas = document.querySelector('canvas');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const W = 4096, H = 2652;
let playing = !reduced.matches && !navigator.connection?.saveData;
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

// actor.bin stores the gzipped RGBA difference from the opaque painting, including color under transparent pixels.
async function actorLayer() {
  const response = await get('actor.bin');
  const data = response.body.pipeThrough(new DecompressionStream('gzip'));
  const diff = new Uint32Array(await new Response(data).arrayBuffer());
  await poster.decode();
  const buffer = document.createElement('canvas');
  buffer.width = W;
  buffer.height = H;
  const ctx = buffer.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(poster,0,0);
  const actor = ctx.getImageData(0,0,W,H);
  buffer.width = buffer.height = 0;
  const pixels = new Uint32Array(actor.data.buffer);
  if (diff.length !== pixels.length) throw Error('Incomplete figure.');
  for (let i=0; i<pixels.length; i++) pixels[i] ^= diff[i];
  return actor;
}

async function layer(file) {
  const blob = await (await get(file)).blob();
  return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}

async function load() {
  state = 'loading';
  const gl = canvas.getContext('webgl2', { alpha: false, depth: false, antialias: false });
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < W || !window.DecompressionStream) {
    showStill('This browser does not support the live wallpaper.');
    return;
  }
  const [{createRenderer}, {createMotion}, rig, actor, plate, cuts, closed, EmberLight, splats] = await Promise.all([
    import('./renderer.js?v=2'), import('./motion.js?v=2'), get('portrait.json').then(r => r.json()),
    actorLayer(), layer('plate.webp'), layer('cuts.webp'), layer('closed.png'), layer('EmberLight.webp'),
    get('cloud.bin').then(r => r.arrayBuffer())
  ]);
  try {
    if (state === 'unavailable') return;
    driver = createMotion(rig);
    draw = createRenderer(gl, rig, { source: poster, actor, plate, cuts, closed, EmberLight, splats });
    draw(driver.frame(0,0));
    state = 'ready';
    canvas.classList.add('live');
    playback();
  } finally {
    for (const bitmap of [plate, cuts, closed, EmberLight]) bitmap.close();
  }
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
reduced.onchange = () => { playing = !reduced.matches; playback() };
layout();
playback();
