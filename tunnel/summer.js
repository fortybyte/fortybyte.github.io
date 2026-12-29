import { createScene } from './scene.js?v=2';

const box = document.querySelector('main');
const poster = document.querySelector('img');
const canvas = document.querySelector('canvas');
let scene, frame, last, still = false, elapsed = 0;
let target = [0,0], held = false, reaction = 0;
const clamp = x => Math.min(1, Math.max(-1, x));
const ease = x => { const s = Math.max(0,clamp(x)); return s*s*(3-2*s) };

function image(url) {
  const bitmap = new Image();
  bitmap.src = url;
  return bitmap.decode().then(() => bitmap);
}

function spring(speed) {
  let position = 0, velocity = 0;
  return (goal,dt) => {
    const offset = position-goal;
    const decay = Math.exp(-speed*dt);
    const slope = velocity+speed*offset;
    position = goal+(offset+slope*dt)*decay;
    velocity = (velocity-speed*slope*dt)*decay;
    return position;
  };
}

const pan = spring(12), tilt = spring(12), lookX = spring(23), lookY = spring(23);
const lean = spring(7), lift = spring(6), gust = spring(4);
const blinks = [.83,5.93,10.2,10.54,16.96,21.85,29.1,32.31,37.92,43.13,49.37,54.66];

function blink(t) {
  return ease(t/.088)*(1-ease((t-.118)/.14));
}

function pose(dt) {
  const t = elapsed, [x,y] = target;
  const since = t-reaction;
  const attention = ease(since/.45)*(1-ease((since-1.3)/1.25));
  const shut = Math.max(blinks.reduce((s,b)=>Math.max(s,blink(t%59-b)),0),
    reaction>0 ? blink(since-.05) : 0);
  const idle = Math.sin(t*.67)*.18 + .27*Math.sin(t*.21);
  const glance = ease((t%13.9-6.42)/.16)*(1-ease((t%13.9-8.04)/.24));
  const gaze = [lookX(clamp(x*.83+idle*.4+.46*glance),dt),lookY(clamp(y*.81-.32*glance+idle*.23),dt)];
  const neck = [lean(x*.76 + idle + .27*attention,dt),lift(y*.6-.34*attention,dt)];
  const breeze = .49*Math.sin(1.53*t+.3)+.33*Math.sin(2.74*t)+.18*Math.sin(.61*t);
  const impulse = ease(since/.18)*(1-ease((since-.38)/1.53));
  return {t, gaze, neck, shut, attention, wind:gust(breeze+.76*impulse+(held?.55:0),dt),
          view:[pan(x,dt),tilt(y,dt)]};
}

function resize() {
  const dpr = Math.max(1,devicePixelRatio);
  box.style.maxWidth = 4000/dpr+'px';
  const width = Math.max(1,Math.round(box.getBoundingClientRect().width*dpr));
  if(canvas.width!==width){
    canvas.width = width;
    canvas.height = Math.round(width*.65);
    scene?.draw(pose(0));
  }
}

function fallback(e) {
  cancelAnimationFrame(frame);
  scene = null;
  canvas.classList.remove('live');
  poster.src = 'summer.jpg';
  console.warn('Showing the original painting.',e);
}

function tick(now) {
  if (document.hidden || still || !scene) return;
  if (last===undefined || now-last>=1000/30-1) {
    const dt = last===undefined ? 0 : Math.min(.1,(now-last)/1000);
    last = now;
    elapsed += dt;
    scene.draw(pose(dt));
  }
  frame = requestAnimationFrame(tick);
}

function resume() {
  cancelAnimationFrame(frame);
  last = undefined;
  if (scene && !document.hidden && !still) frame = requestAnimationFrame(tick);
}

function point(e) {
  if (!e.isPrimary || (e.pointerType==='touch'&&!held)) return;
  const r = box.getBoundingClientRect();
  target = [clamp((e.clientX-r.left)*2/r.width-1),clamp((e.clientY-r.top)*2/r.height-1)];
}
function reset() { target=[0,0]; held=false }

window.addEventListener('pointermove',point);
window.addEventListener('blur',reset);
document.documentElement.addEventListener('pointerleave',reset);
canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  held=true;
  canvas.setPointerCapture(e.pointerId);
  point(e);
  reaction=elapsed;
});
canvas.addEventListener('lostpointercapture',e=>{
  held=false;
  if(e.pointerType!=='mouse')reset();
});
canvas.addEventListener('webglcontextlost',()=>fallback('Graphics context lost.'));
document.addEventListener('visibilitychange',resume);
window.addEventListener('resize',resize);
window.addEventListener('keydown',e=>{
  if (e.metaKey||e.ctrlKey||e.altKey||e.repeat) return;
  if(e.key===' '){ e.preventDefault(); still=!still; resume() }
  if(e.key==='Enter')reaction=elapsed;
});

async function start() {
  resize();
  const layers = Promise.all([image('mask.webp'),image('behind.webp'),poster.decode()]);
  const gl = canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
  const [mask,behind] = await layers;
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE)<4000) throw Error('WebGL 2 unavailable.');
  scene = createScene(gl,poster,mask,behind);
  scene.draw(pose(0));
  canvas.classList.add('live');
  resume();
  image('summer.jpg').then(full=>{
    if (!scene) return;
    scene.detail(full);
    scene.draw(pose(0));
    canvas.dataset.quality='full';
  }).catch(e=>console.warn('Keeping the opening textures.',e));
}

start().catch(fallback);
