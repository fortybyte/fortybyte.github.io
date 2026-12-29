const art = document.querySelector('main');
const poster = document.querySelector('img');
const canvas = document.querySelector('canvas');
const controls = document.querySelector('footer');
const motion = document.querySelector('#motion');
const fit = document.querySelector('#fit');
const fullscreen = document.querySelector('#fullscreen');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = matchMedia('(orientation: portrait)');
const W = 4096, H = 2652;
let contain = !portrait.matches;
let playing = !reduced.matches && !navigator.connection?.saveData;
let state = 'still', draw, driver, frame, previous, elapsed = 0, timeout, grip;

function reveal() {
  controls.classList.add('visible');
  clearTimeout(timeout);
  timeout = setTimeout(() => controls.classList.remove('visible'), 2600);
}

function button(node, label, path) {
  node.title = label;
  node.setAttribute('aria-label', label);
  if (node === fit) node.textContent = contain ? 'Fill' : 'Fit';
  else node.querySelector('path').setAttribute('d', path);
  node.hidden = false;
}

function layout() {
  const dpr = Math.max(1, devicePixelRatio);
  const x = innerWidth/W, y = innerHeight/H;
  const scale = Math.min(1/dpr, contain ? Math.min(x,y) : Math.max(x,y));
  art.style.width = W*scale + 'px';
  const width = Math.round(W*scale*dpr);
  if (canvas.width !== width) {
    canvas.width = width;
    canvas.height = Math.round(H*scale*dpr);
    if (state === 'ready') paint(0);
  }
  button(fit, contain ? 'Fill screen' : 'Show full painting');
  fit.hidden = Math.min(x,y) >= 1/dpr || Math.abs(x-y) < .001;
  if (document.fullscreenEnabled) {
    button(fullscreen, document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen', document.fullscreenElement
      ? 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5'
      : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6');
  }
}

function showStill(error) {
  state = 'unavailable';
  cancelAnimationFrame(frame);
  canvas.classList.remove('live');
  motion.hidden = true;
  draw = driver = null;
  console.warn('Showing the original Ember Halo illustration.', error);
}

function paint(delta) {
  try {
    elapsed = (elapsed + delta) % 1056;
    draw(driver.frame(elapsed, Math.min(delta,.1)));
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
  button(motion, playing ? 'Pause motion' : 'Play motion', playing
    ? 'M8 5v14M16 5v14' : 'M6 4l13 8-13 8z');
  if (!playing || document.hidden) {
    release();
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
  const [{createRenderer}, {createMotion}, rig, actor, plate, cuts, closed, EmberLight] = await Promise.all([
    import('./renderer.js'), import('./motion.js'), get('portrait.json').then(r => r.json()),
    actorLayer(), layer('plate.webp'), layer('cuts.webp'), layer('closed.png'), layer('EmberLight.webp')
  ]);
  try {
    if (state === 'unavailable') return;
    driver = createMotion(rig);
    draw = createRenderer(gl, rig, { source: poster, actor, plate, cuts, closed, EmberLight });
    draw(driver.frame(0,0));
    state = 'ready';
    canvas.classList.add('live');
    playback();
  } finally {
    for (const bitmap of [plate, cuts, closed, EmberLight]) bitmap.close();
  }
}

function release() {
  if (grip) driver?.release();
  grip = null;
}

canvas.addEventListener('webglcontextlost', () => showStill('Graphics context lost.'));
canvas.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || !playing || state !== 'ready') return;
  canvas.setPointerCapture(e.pointerId);
  grip = {x:e.clientX, y:e.clientY};
  driver.press();
});
canvas.addEventListener('pointermove', e => {
  if (!grip || !e.isPrimary) return;
  const dx = e.clientX-grip.x, dy = e.clientY-grip.y;
  if (Math.hypot(dx,dy) < 4) return;
  const span = Math.min(innerWidth,innerHeight)*.24;
  driver.drag(Math.tanh(dx/span), Math.tanh(dy/span));
});
canvas.addEventListener('lostpointercapture', release);
window.addEventListener('blur', release);
window.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && !grip) reveal() });
window.addEventListener('pointerdown', reveal);
window.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || (e.target.closest('button') && e.key.toLowerCase() !== 'f')) return;
  if (e.key === ' ' && !motion.hidden) motion.click();
  else if (e.key === 'Enter' && playing) driver?.press();
  else if (e.key.toLowerCase() === 'f' && !fullscreen.hidden) fullscreen.click();
  else return;
  e.preventDefault();
  reveal();
});
fit.onclick = () => { contain = !contain; layout() };
motion.onclick = () => { playing = !playing; playback() };
fullscreen.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { fullscreen.hidden = true }
};
document.addEventListener('fullscreenchange', layout);
document.addEventListener('visibilitychange', playback);
window.addEventListener('resize', layout);
portrait.onchange = () => { contain = !portrait.matches; layout() };
reduced.onchange = () => { playing = !reduced.matches; playback() };
layout();
playback();
