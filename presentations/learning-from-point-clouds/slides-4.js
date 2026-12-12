'use strict';
// Module 2 · PointNet++: neighborhoods and density
(() => {
const { h, svg: S, fmt } = TALK;
const C = CHAIR;
const rng = seed => () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };

// ---------- Farthest-point sampling on the chair and on its front edge ----------
(() => {
const X = [0, 1, 4, 5, 10], budget = 32;
const anchor = [.24, 0, .435];
const edge = X.map(x => [.04 + .04 * x, 0, anchor[2]]);
// Place five of the synthetic seat samples exactly on the lip for this exercise.
// Both 3D methods see the same 3,090 points. The rest of the lecture is untouched.
const marks = edge.map(p => C.nearest(p));
const chair = C.pts.slice();
marks.forEach((id, i) => { chair[id] = { ...chair[id], p: edge[i] }; });
const xyz = chair.map(q => q.p);
const shuffled = chair.map(q => q.i), random = rng(91);
for (let i = shuffled.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
}

// Each step updates one distance to the nearest centre per point.
// The first maximizer wins ties, so the smaller coordinate wins on the sorted line.
function sample(points, distance, seed, count, fixedOrder) {
  const nearest = points.map(() => Infinity), owner = [], chosen = [], history = [];
  let next = seed;
  for (let k = 0; k < count; k++) {
    const centre = fixedOrder ? fixedOrder[k] : next;
    chosen.push(centre);
    next = 0;
    points.forEach((p, i) => {
      const d = distance(p, points[centre]);
      if (d < nearest[i]) { nearest[i] = d; owner[i] = centre; }
      if (nearest[i] > nearest[next]) next = i;
    });
    if (points === X) history.push(nearest.slice());
  }
  return { chosen, history, far: next, closest: owner[next], gap: nearest[next] };
}
const examples = X.map((_, i) => sample(X, (a,b) => Math.abs(a-b), i, 4));
const randomSet = sample(xyz, C.dist, 0, budget, shuffled);
const spatial = [];
const clamp = t => Math.min(1, Math.max(0, t));
const mix = (a,b,t) => a + (b-a)*t;
const phase = (t,a,b) => {
  const u = clamp((t-a)/(b-a));
  return u*u*(3-2*u);
};
// Recover the animation clock for staggered events inside a single presenter step.
const time = v => v < .5 ? Math.cbrt(v/4) : 1 - Math.cbrt((1-v)/4);
const gold = 'var(--accent)', ground = 'var(--ground)', ink = 'var(--ink)';
const fade = (s,a) => a <= 0 ? '' : a >= 1 ? s : S.g(s,{attr:` opacity="${a}"`});
const label = (x,y,text,size=28,cls='ink',weight=400) =>
  S.text(x,y,text,{size,cls,weight,anchor:'middle'});
const dot = (x,y,r,color) => S.circle(x,y,r,color,{stroke:ground,sw:2.5});
const ring = (x,y,r,color) => S.circle(x,y,r,'none',{stroke:color,sw:2.5});
const baseY = 565, unit = 116;

// Tilt the seat edge toward the screen, then move in about its midpoint.
// Its marks always go through the same 3D camera as the seat itself.
function viewOfEdge(view, progress) {
  const [x,y] = C.proj(anchor,view);
  const turn = phase(progress,0,.72), zoom = phase(progress,.13,.91);
  return C.view({
    c: anchor, yaw: view.yaw * (1-turn), pitch: view.pitch * (1-turn),
    ox: mix(x,800,zoom), oy: mix(y,baseY,zoom),
    scale: mix(view.scale,unit/.04,zoom)
  });
}
function cloud(g,view,opacity,dim) {
  if (opacity <= 0) return;
  C.drawPoints(g,view,q=>({
    c: '#79ddd2', r: Math.min(3.6,2.25*view.scale/640),
    a: opacity*(1-.67*dim)*(q.n[1]>0 || q.n[2]<0 || q.n[0]<0 ? .48 : .96)
  }),chair);
}
function centres(view,set,progress) {
  let s = '';
  set.chosen.forEach((id,i) => {
    const a = clamp(progress*budget-i);
    if (!a) return;
    const [x,y] = C.proj(xyz[id],view);
    s += fade(dot(x,y,9,gold),a);
  });
  return s;
}
function worstGap(view,set) {
  const [x,y] = C.proj(xyz[set.far],view);
  const [u,v] = C.proj(xyz[set.closest],view);
  return S.line(x,y,u,v,ground,6) + S.line(x,y,u,v,ink,2.6,{dash:'7 5'}) +
    dot(u,v,9,gold) + dot(x,y,6,ink) + ring(x,y,14,ink);
}

function ruler(c, positions, data, opacity, z, returning) {
  const step = Math.max(0,Math.min(3,Math.floor(c.p.round))), next = Math.min(step+1,3);
  const t = time(c.p.round-step), update = phase(t,.23,.86);
  const active = i => {
    const k = data.chosen.indexOf(i);
    return k < 0 || k > step+1 ? 0 : k <= step ? 1 : phase(t,.06,.38);
  };
  let graph = label(800,107,'Distance to nearest centre',32,'teal',600);
  let dots = '', bars = '';
  // Connect each centre to the most distant sample it serves on each side.
  // At a midpoint two links meet, showing the equal distances to both centres.
  const guides = k => data.chosen.slice(0,k+1).map(id=>{
    const nearest = X.map((x,i)=>Math.abs(x-X[id])===data.history[k][i] ? i : id);
    return [Math.min(...nearest),Math.max(...nearest)].map(j=> j === id ? '' :
      S.line(positions[id][0],baseY,positions[j][0],baseY-38*data.history[k][j],
        'var(--quiet)',2,{dash:'6 7'})).join('');
  }).join('');
  const links = fade(guides(step),1-update)+fade(guides(next),update);
  const [first,last] = [positions[0],positions[4]];
  const line = S.line(...first,...last,ground,9) + S.line(...first,...last,'var(--quiet)',2.5);
  positions.forEach(([x,y],i) => {
    const amount = active(i), r = mix(8,11,z);
    const before = data.history[step][i], after = data.history[next][i];
    const d = mix(before,after,update);
    const top = baseY-38*d;
    if (d > .01) {
      const changing = before !== after;
      const textAlpha = changing ? Math.abs(2*update-1) : 1;
      const value = update < .5 ? before : after;
      const winner = i === data.chosen[step+1] ? phase(t,0,.15)*(1-update) : 0;
      bars += S.rect(x-21,top,42,38*d,'var(--teal)',{op:.75,rx:3}) +
        fade(S.rect(x-21,top,42,38*d,gold,{rx:3}),winner);
      if (value) bars += fade(label(x,top-18,value,32,'teal',600),textAlpha);
    }
    graph += label(x,baseY+58,X[i],30,'ink',600);
    const seed = i === data.chosen[0];
    const goldAlpha = seed ? 1 : amount*(1-phase(returning,0,.18));
    dots += dot(x,y,r,ink) + fade(dot(x,y,r+2,gold)+ring(x,y,r+6,gold),goldAlpha);
    const button = c.q('#seed19-'+i);
    const w = mix(26,60,z);
    button.disabled = !((c.beat === 2 || c.beat === 3) && opacity > .8);
    button.setAttribute('aria-pressed',String(i===data.chosen[0]));
    Object.assign(button.style,{left:x-w/2+'px',top:y-26+'px',width:w+'px',display:button.disabled?'none':'block'});
  });
  const seed = positions[data.chosen[0]];
  const side = seed[0] < 800 ? -1 : 1, tx = 800+side*460;
  const seedCaption = S.path(`M${seed[0]} ${seed[1]+19} v57 H${tx-side*99}`,gold,2) +
    label(tx,seed[1]+85,'First centre',27,'acc',600);
  let order=label(581,752,'Centres',27,'q');
  data.chosen.forEach((id,i)=>{
    const x = 697+126*i;
    order += fade((i ? S.arrow(x-88,742,x-38,742) : '')+label(x,753,X[id],34,'acc',600),active(id));
  });
  const chart = phase(z,.82,1)*opacity;
  const eq = c.q('#rule19');
  const eqOpacity = chart*phase(c.p.round,1.1,2);
  eq.style.opacity = eqOpacity;
  eq.setAttribute('aria-hidden',String(!eqOpacity));
  const ticks = phase(z,.67,.95);
  return fade(links+bars,chart)+fade(line+dots,opacity)+
    fade(seedCaption,opacity*(1-phase(z,0,.24))*(1-phase(returning,0,.15)))+
    fade(graph+order+label(800,823,'Seat edge  ·  4 cm per unit',23,'q'),ticks*opacity);
}

TALK.slide(8, {
  title: 'Farthest-point sampling', canvas: true,
  base: { random:0, edge:0, zoom:0, round:0, back:0, compare:0 },
  beats: [
    { cue: 'We have 3,090 points and a budget of 32 centres for local PointNets. Where would you put them?' },
    { cue: 'Take a random sample of 32. Trace the white segment from the foot to its nearest gold centre. The worst gap here is 39.3 cm. How could we use those 32 choices more evenly?', random:1, dur:1350 },
    { cue: 'Look at the front edge of the seat. Keep just the five marked samples. The gold point is our first centre. Use the left end for the worked example or click any marker to try a different start.', edge:1, dur:1200 },
    { cue: 'Follow that same gold point as the edge turns face on. The five points lie on one straight line. The numbers below are positions, the bars above are distances to the nearest centre. Which point is farthest?', zoom:1, dur:2050 },
    { cue: 'Starting at 0, we take 10. Each point now measures its distance to the closer of the two ends. Pause here. Where is the largest remaining gap?', round:1, dur:1200 },
    { cue: 'On the default run, 5 wins. Now 4 is only one unit from 5. S is the set of selected centres. Read the formula from left to right. Find the closest centre for each sample, then take the sample with the largest of those distances. Which points tie?', round:2, dur:1250 },
    { cue: 'At the default start, 1 and 4 both have distance one. Take the smaller position, 1. The remaining point is still one unit from 5. The tie rule is a choice.', round:3, dur:1100 },
    { cue: 'Keep the same first centre. Bring back all 3,090 points and rerun the selection in three dimensions. Now each distance uses x, y and z. Follow the new centres to the legs.', back:1, dur:2950 },
    { cue: 'Compare the longest white segment on each chair. Both use 32 centres. Read the largest distance from any sample to its closest centre. We have locations for our local PointNets. Which neighbours belong to each one?', compare:1, dur:1250 }
  ],
  notes: 'The opening random sample uses a reproducible shuffle with seed 91. A white ring marks the worst-covered sample and the dashed segment connects it to its closest centre. The length shown is the 3D distance. For this demonstration five seat samples are placed exactly on the front lip, 4 cm per coordinate unit. The other 3,085 samples are unchanged. Both samplers use this same synthetic chair. We restrict the problem to collinear points so that 3D distances between the five are preserved up to units. Projecting the whole chair onto one axis would lose information. On the line each bar measures distance to the nearest selected centre. On each advance choose the largest bar, update all distances, then pause. Returning to 3D reuses only the seed and computes the full selection again. A different seed can change the result. An isolated outlier can attract a centre. The comparison is for this cloud and this random draw.',
  exercise: 'Let the audience choose the first centre on the seat edge. Start at the left end for the worked example. Call for the next centre before each reveal. Repeat with a different first point.',
  answer: 'Starting at 0 gives 10, 5 and then 1. Once 0 and 10 are selected, the distances are 0, 1, 4, 5 and 0. Adding 5 changes the distance at 4 to 1. Resolve ties by the smaller coordinate.',
  html: () => S.open()+'<g id="fps19"></g>'+S.close+
    h.at(100,183,h.tex(String.raw`d_i=\min_{c\in S}\lVert x_i-c\rVert \qquad c_{\mathrm{next}}=\underset{x_i}{\arg\max}\;d_i`,{cls:'sm'}),{id:'rule19',w:1400,align:'center'})+
    X.map((value,i)=>`<button type="button" id="seed19-${i}" aria-label="Start at position ${value}" class="abs" style="height:52px;padding:0;border:0;background:transparent;border-radius:50%;cursor:pointer"></button>`).join(''),
  enter(c) {
    const figure = c.q('#fps19');
    figure.dataset.seed = '0';
    X.forEach((_,i)=>{
      c.q('#seed19-'+i).onclick = e => {
        e.stopPropagation();
        figure.dataset.seed = String(i);
        TALK.redraw();
      };
    });
  },
  draw(c) {
    const {random:r,edge:e,zoom,back,compare:b} = c.p;
    const figure = c.q('#fps19'), seed = Number(figure.dataset.seed);
    const fps = spatial[seed] || (spatial[seed]=sample(xyz,C.dist,marks[seed],budget));
    const returning = time(back), reveal = phase(returning,.56,.96);
    const z = time(zoom)*(1-phase(returning,0,.58));
    const edgeTime = time(e), focus = phase(edgeTime,.2,.86)*(1-phase(returning,.44,.70));
    const gap = phase(time(r),.64,1)*(1-phase(edgeTime,0,.32));
    const highlight = phase(edgeTime,.27,.8)*(1-phase(returning,.48,.65));
    const normal = C.view({ox:800+380*b,oy:425,scale:650-92*b,yaw:.50,pitch:.32});
    const close = C.view({...normal,scale:mix(normal.scale,736,focus),yaw:mix(.50,.32,focus),pitch:mix(.32,.39,focus)});
    const view = viewOfEdge(close,z);
    const visible = 1-phase(z,.25,.78);
    cloud(c.g,view,visible,clamp(r*.74+highlight*.26));
    let s = '';
    const count = phase(time(r),0,.63);
    const initial = 1-phase(edgeTime,0,.35);
    s += fade(centres(view,randomSet,count),initial);
    s += fade(worstGap(view,randomSet),gap);
    s += fade(label(800,815,'3,090 points',30,'ink',600),1-phase(time(r),0,.22));
    s += fade(label(800,66,'32 random centres',32,'ink',600),initial*phase(time(r),0,.38));
    const gapLabel = (x,set) => label(x,810,'Largest gap   '+(100*set.gap).toFixed(1)+' cm',30,'ink',600);
    s += fade(gapLabel(800,randomSet),gap);
    s += ruler(c,edge.map(p=>C.proj(p,view).slice(0,2)),examples[seed],highlight,z,returning);
    if (back>0) {
      const t = phase(time(b),.38,1);
      s += centres(view,fps,Math.max(reveal,phase(returning,.46,.50)/budget));
      s += fade(label(normal.ox,66,'Farthest-point sampling',32,'ink',600),reveal);
      s += fade(label(normal.ox,812,'32 centres',30,'acc',600),reveal*(1-phase(time(b),0,.28)));
      s += fade(worstGap(view,fps)+gapLabel(normal.ox,fps),t);
      if (t) {
        const left = C.view({...normal,ox:420});
        cloud(c.g,left,t,.74);
        s += fade(centres(left,randomSet,1)+worstGap(left,randomSet)+gapLabel(left.ox,randomSet)+
          label(left.ox,66,'Random sampling',32,'ink',600),t);
      }
      s += fade(label(800,837,'32 centres each',25,'q'),t);
    }
    figure.innerHTML=s;
  }
});
})();

// ---------- 20 · Radius and kNN encode different assumptions ----------
const rows20 = [['dense', [.05, .1, .2, .5]], ['sparse', [.1, .6, 1]], ['empty ball', [.6, 1, 1.4]]];
const qx = d => 330 + d * 560;
// 2D lab cloud: dense left half, thinned right half; query near the boundary.
const lab20 = (() => { const r = rng(2020), out = []; for (let i = 0; i < 900; i++) out.push([-1.5 + 3 * r(), -.9 + 1.8 * r(), r()]); return out; })();
const Q20 = [.02, 0], L20 = { cx: 760, cy: 450, k: 300 };
TALK.slide(9, {
  canvas: true,
  fix: [['two in the neighbors lab. Reduce right-side density and compare fixed radius with fixed k. The lab uses r=0.36 and k=12, distinct from this table.', 'two on the density slider. Reduce right-side density and compare fixed radius with fixed k. The slider uses r=0.36 and k=12, distinct from this table.']],
  base: { rad: 0, knn: 0, lab: 0, dens: 1 },
  beats: [
    { cue: 'Query at 0, excluded. Three clouds, sorted distances in metres.' },
    { cue: 'Radius r = 0.25: fixed physical support, variable count. One ball is empty.', rad: 1 },
    { cue: 'k = 2: fixed count. In sparse clouds the support stretches to 0.6 and 1.0 m.', knn: 1 },
    { cue: 'Thin the right side. The ball keeps its 0.36 m radius; kNN keeps 12 and reaches farther.', lab: 1, demo: { key: 'dens', seq: [1, .12, .35], dur: 3200 } },
  ],
  controls: [{ key: 'dens', label: 'right-side density', min: .05, max: 1, step: .01, x: 960, y: 800, b: 3, fmt: v => Math.round(v * 100) + '%' }],
  html: () => `<div data-e="3">` + S.open() + rows20.map(([lab, ds], r) => {
    const y = 230 + r * 190;
    let s = S.text(300, y + 10, lab, { size: 27, anchor: 'end', cls: 'ink' }) + S.line(qx(0), y, qx(1.5), y, 'var(--rule)', 2);
    s += S.rect(qx(0), y - 30, qx(.25) - qx(0), 60, 'var(--teal)', { op: .16, b: 1 }) + S.line(qx(.25), y - 34, qx(.25), y + 34, 'var(--teal)', 2, { dash: '5 5', b: 1 });
    s += S.circle(qx(0), y, 11, 'none', { stroke: 'var(--ink)', sw: 3 });
    ds.forEach((d, i) => {
      s += S.circle(qx(d), y, 10, 'var(--ink)');
      s += S.circle(qx(d), y, 18, 'none', { stroke: 'var(--accent)', sw: 3, b: i < 2 ? 2 : 99 });
      s += S.text(qx(d), y + 46 + (r === 0 && i % 2 ? 28 : 0), d.toFixed(2), { size: 22, anchor: 'middle' });
    });
    const inR = ds.filter(d => d <= .25).length;
    s += S.text(qx(1.62), y - 6, inR ? `radius: ${inR}` : 'radius: none', { size: 25, cls: 'teal', b: 1 });
    s += S.text(qx(1.62), y + 28, `kNN reaches ${ds[1].toFixed(2)} m`, { size: 25, cls: 'acc', b: 2 });
    return s;
  }).join('') + S.close + `</div>` +
    h.at(80, 120, '<span class="small q">slider example, not the table: r = 0.36 m · k = 12 · query ⊗</span>', { b: 3 }) +
    h.at(1240, 260, '<div class="small teal">ball count</div><div class="huge teal" id="bc20"></div><div class="small acc" style="margin-top:26px">kNN radius</div><div class="huge acc" id="kr20"></div>', { b: 3 }),
  draw(c) {
    const p = c.p; if (c.beat < 3) return;
    const g = c.g, P = lab20.filter(([x, y, u]) => x < 0 || u < p.dens);
    const sx = x => L20.cx + x * L20.k, sy = y => L20.cy - y * L20.k;
    const dists = P.map(q => Math.hypot(q[0] - Q20[0], q[1] - Q20[1])).sort((a, b) => a - b);
    const kr = dists[11], inBall = dists.filter(d => d <= .36).length;
    g.strokeStyle = '#3a4246'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx(0), sy(-.95)); g.lineTo(sx(0), sy(.95)); g.stroke();
    for (const [x, y] of P) { const d = Math.hypot(x - Q20[0], y - Q20[1]); g.fillStyle = d <= kr ? '#ffc581' : d <= .36 ? '#79ddd2' : '#6d777c'; g.beginPath(); g.arc(sx(x), sy(y), d <= kr ? 6 : 4, 0, 6.29); g.fill(); }
    g.lineWidth = 3; g.strokeStyle = '#79ddd2'; g.setLineDash([8, 7]); g.beginPath(); g.arc(sx(Q20[0]), sy(Q20[1]), .36 * L20.k, 0, 6.29); g.stroke();
    g.strokeStyle = '#ffc581'; g.setLineDash([]); g.beginPath(); g.arc(sx(Q20[0]), sy(Q20[1]), kr * L20.k, 0, 6.29); g.stroke();
    g.strokeStyle = '#f2f3f3'; g.lineWidth = 3; g.beginPath(); g.arc(sx(Q20[0]), sy(Q20[1]), 11, 0, 6.29); g.stroke();
    g.font = '24px "Fira Sans"'; g.fillStyle = '#b8c1c6'; g.fillText('dense', sx(-1.4), sy(-.98) + 34); g.fillText('thinned', sx(1.05), sy(-.98) + 34);
    c.q('#bc20').textContent = inBall; c.q('#kr20').textContent = kr.toFixed(2) + ' m';
  },
});

// ---------- 21 · Set abstraction keeps a local coordinate frame ----------
const cen21 = C.fps(512, 'unit');
const show21 = cen21.filter((_, i) => i % 64 === 5).slice(0, 7); // a few groups to draw
const focus21 = C.nearest([.45, .04, .43]); // a centre near the front seat corner
const grp21 = C.ball(focus21, .2, 'unit').slice(0, 32);
TALK.slide(10, {
  canvas: true,
  base: { cen: 0, grp: 0, tx: 0, rot: 0, panel: 0 },
  beats: [
    { cue: 'Unit-ball chair. FPS picks 512 centres for SA1.', cen: 1 },
    { cue: 'Each centre gathers up to 32 neighbours within r = 0.2 in normalized units, not 20 cm.', grp: 1 },
    { cue: 'Subtract the centre. Translate the whole chair: the local group does not change.', panel: 1, tx: .35, dur: 1600 },
    { cue: 'Rotate the chair instead: the local coordinates rotate too. Translation cancels; rotation does not.', tx: 0, rot: .9, dur: 1800 },
    { cue: 'The single-scale grouping (SSG) classifier trace. Where do 131 and 259 come from?', panel: 0, rot: 0, grp: 0 },
  ],
  html: () => h.at(1110, 120, '<span class="small q">group around one centre, p − c</span>', { b: 2, e: 4 }) +
    h.at(1110, 700, h.tex(String.raw`(\mathbf p+\mathbf t)-(\mathbf c+\mathbf t)=\mathbf p-\mathbf c`, { cls: 'sm' }), { b: 2, e: 3 }) +
    h.at(1110, 700, h.tex(String.raw`R\mathbf p-R\mathbf c=R(\mathbf p-\mathbf c)\neq \mathbf p-\mathbf c`, { cls: 'sm' }), { b: 3, e: 4 }) +
    h.at(820, 130, h.table([['Stage', 'grouped input', 'output'], ['SA1: 512, r 0.2, K 32', '512 × 32 × 3', '512 × 128'], ['SA2: 128, r 0.4, K 64', '128 × 64 × <b class="acc">131</b>', '128 × 256'], ['global SA', '128 × <b class="acc">259</b>', '1024'], ['classifier', '512 → 256 → 40', 'dropout keep 0.5']], { quiet: [2], style: 'font-size:25px' }), { b: 4 }) +
    h.at(820, 560, '131 = 3 relative xyz + 128 features<br>259 = 3 xyz + 256 features', { cls: 'take', b: 4 }),
  draw(c) {
    const p = c.p, g = c.g;
    const small = c.beat === 4;
    const v = C.view({ ox: small ? 380 : 560, oy: 460, scale: small ? 600 : 820, yaw: .68 + p.rot });
    const shift = [p.tx * .9, 0, 0];
    const cen = new Set(cen21), grp = new Set(grp21);
    const P = q => [q.p[0] + shift[0], q.p[1], q.p[2]];
    const items = C.pts.map(q => { const xy = C.proj(P(q), v); return [xy, q]; }).sort((a, b) => b[0][2] - a[0][2]);
    for (const [[x, y], q] of items) {
      let col = '#3b5450', r = 2;
      if (p.cen > .5 && cen.has(q.i)) { col = '#a7b9ff'; r = 3.2; }
      if (p.grp > .5 && grp.has(q.i)) { col = '#ffc581'; r = 4.5; }
      g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
    }
    if (p.grp > .5) {
      const rpx = .2 * C.maxR * v.scale;
      for (const i of [...show21, focus21]) { const [x, y] = C.proj(P(C.pts[i]), v); g.strokeStyle = i === focus21 ? '#ffc581' : '#a7b9ff'; g.lineWidth = 2; g.globalAlpha = .8; g.beginPath(); g.arc(x, y, rpx, 0, 6.29); g.stroke(); g.globalAlpha = 1; }
    }
    if (p.panel > .01) { // the local group in its own translated frame, same view rotation as the chair
      const pc = [1330, 420], k = 1500, cpt = C.pts[focus21].p;
      g.globalAlpha = Math.min(1, p.panel);
      g.strokeStyle = '#5d676e'; g.lineWidth = 1.5; g.strokeRect(1110, 160, 440, 520);
      const vv = Object.assign({}, v, { ox: pc[0], oy: pc[1], scale: k, c: [0, 0, 0] });
      for (const i of grp21) { const rel = C.pts[i].p.map((t, d) => t - cpt[d]); const [x, y] = C.proj(rel, vv); g.fillStyle = '#ffc581'; g.beginPath(); g.arc(x, y, 6, 0, 6.29); g.fill(); }
      g.strokeStyle = '#f2f3f3'; g.lineWidth = 3; g.beginPath(); g.arc(pc[0], pc[1], 10, 0, 6.29); g.stroke();
      g.globalAlpha = 1;
    }
  },
});

// ---------- 22 · MSG trains across scales and missing points ----------
const cen22 = C.nearest([.45, .03, .39]); // front-right seat corner, above a leg
const keep22 = (() => { const r = rng(2222); return C.pts.map(() => r()); })();
const radii22 = [[.1, 16, 64, '#79ddd2'], [.2, 32, 128, '#a7b9ff'], [.4, 128, 128, '#ef9fca']];
TALK.slide(11, {
  title: "Multi-scale grouping and input dropout",
  canvas: true,
  base: { theta: 0, drop: 0 },
  beats: [
    { cue: 'One centre, three radii in unit-ball coordinates. Count the points in each ball, before the cap.' },
    { cue: 'Each branch has its own MLP; concatenate 64 + 128 + 128 = 320.' },
    { cue: 'Random input dropout: one θ per cloud from U(0, 0.95), then drop each point with probability θ.', drop: 1, demo: { key: 'theta', seq: [0, .9, .5], dur: 3000 } },
    { cue: 'Compare single-scale (SSG) and multi-scale grouping (MSG), each with and without input dropout, under matched budgets; occlusion is a separate test.' },
  ],
  controls: [{ key: 'theta', label: 'θ (drop probability)', min: 0, max: .95, step: .01, x: 120, y: 810, b: 2, fmt: v => v.toFixed(2) }],
  html: () => h.at(1000, 150, h.table([['branch', 'radius', 'cap K', 'channels', 'in ball'], ...radii22.map(([r, k, ch], i) => [['small', 'middle', 'large'][i], r, k, ch, `<span id="n22_${i}"></span>`])], { num: [1, 2, 3, 4], style: 'font-size:27px' })) +
    h.at(1000, 480, h.tex(String.raw`64+128+128=320`, { cls: 'sm' }) + '<div class="small q">channels per centre</div>', { b: 1, e: 2 }) +
    h.at(1000, 470, '<span class="small q">points kept</span><div class="huge" id="kept22"></div>', { b: 2, e: 3 }) +
    h.at(1000, 470, h.table([['', 'no dropout', 'input dropout'], ['single-scale', 'baseline', '+ dropout'], ['multi-scale', '+ scales', '+ scales + dropout']], { style: 'font-size:27px' }), { b: 3 }) +
    h.at(1000, 700, 'θ &lt; 1 still allows an empty cloud:<br>keep a fallback point or mask it.', { cls: 'small q', b: 2 }),
  draw(c) {
    const p = c.p, g = c.g, v = C.view({ ox: 520, oy: 450, scale: 860 });
    const th = p.drop > .5 ? p.theta : 0;
    const alive = q => keep22[q.i] >= th;
    const cu = C.unit[cen22];
    const du = q => Math.hypot(...C.unit[q.i].map((t, d) => t - cu[d]));
    C.drawPoints(c.g, v, q => {
      if (!alive(q) && q.i !== cen22) return null;
      const d = du(q);
      const col = d <= .1 ? '#79ddd2' : d <= .2 ? '#a7b9ff' : d <= .4 ? '#ef9fca' : '#3b4a48';
      return { c: col, r: d <= .4 ? 3 : 2 };
    });
    const [x, y] = C.proj(C.pts[cen22].p, v);
    radii22.forEach(([r, , , col]) => { g.strokeStyle = col; g.lineWidth = 2.5; g.setLineDash([7, 6]); g.beginPath(); g.arc(x, y, r * C.maxR * v.scale, 0, 6.29); g.stroke(); });
    g.setLineDash([]); g.strokeStyle = '#ffc581'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9, 0, 6.29); g.stroke();
    radii22.forEach(([r], i) => { const el = c.q('#n22_' + i); if (el) el.textContent = C.pts.filter(q => alive(q) && du(q) <= r).length; });
    const k = c.q('#kept22'); if (k) k.textContent = fmt.n(C.pts.filter(alive).length) + ' / 3,090';
  },
});

// ---------- 23 · Interpolate features, then recover local detail ----------
const P23 = [800 - 300, 450], nb23 = [[1, 2, -.3], [2, 8, 2.2], [2, 8, 4.0]]; // distance, feature, angle
TALK.slide(12, {
  beats: [
    { cue: 'A fine point needs a feature. Its three coarse neighbours sit at 1, 2 and 2 m with features 2, 8, 8. Predict f̂.' },
    { cue: 'Inverse squared distances: 1, ¼, ¼.' },
    { cue: 'Normalize by 1.5: weights ⅔, ⅙, ⅙. f̂ = 4.' },
    { cue: 'Then concatenate the saved fine-resolution skip features and apply a shared MLP.' },
    { cue: 'Porting trap: the kernel already returns squared distance. Squaring again gives fourth-power weights.' },
  ],
  html: () => {
    let s = S.open();
    nb23.forEach(([d, f, a], i) => {
      const x = P23[0] + Math.cos(a) * d * 150, y = P23[1] - Math.sin(a) * d * 150;
      s += S.line(P23[0], P23[1], x, y, 'var(--rule)', 2, { dash: '6 6' });
      s += S.circle(x, y, 34, 'var(--blue)', { op: .9 }) + S.text(x, y + 10, f, { size: 30, anchor: 'middle', fill: '#111', weight: 600 });
      const mx = (P23[0] + x) / 2, my = (P23[1] + y) / 2;
      s += S.text(mx, my - 14, 'd = ' + d, { size: 23, anchor: 'middle' });
      s += S.text(mx, my + 22, ['1', '¼', '¼'][i], { size: 26, anchor: 'middle', cls: 'teal', b: 1, e: 2 });
      s += S.text(mx, my + 22, ['⅔', '⅙', '⅙'][i], { size: 26, anchor: 'middle', cls: 'acc', b: 2, e: 4 });
    });
    s += S.circle(P23[0], P23[1], 30, 'none', { stroke: 'var(--ink)', sw: 3 }) + S.text(P23[0], P23[1] + 10, '?', { size: 30, anchor: 'middle', cls: 'ink', e: 2 }) + S.text(P23[0], P23[1] + 10, '4', { size: 30, anchor: 'middle', cls: 'acc', weight: 600, b: 2 });
    return s + S.close +
      h.at(960, 170, h.tex(String.raw`w_i=\frac{1/d_i^{2}}{\sum_j 1/d_j^{2}}\qquad \hat f=\sum_i w_i f_i`, { cls: 'sm' })) +
      h.at(960, 320, h.tex(String.raw`\hat f=\tfrac23\cdot2+\tfrac16\cdot8+\tfrac16\cdot8=4`, { cls: 'sm' }), { b: 2 }) +
      h.at(960, 440, h.tex(String.raw`F^{\text{new}}_{\text{fine}}=\mathrm{MLP}\big([\hat f,\ F^{\text{skip}}_{\text{fine}}]\big)`, { cls: 'sm' }), { b: 3 }) +
      h.at(960, 540, 'Interpolation restores resolution;<br>the skip features restore detail.', { cls: 'take', w: 600, b: 3, e: 4 }) +
      h.at(960, 560, 'Weights ∝ 1/d⁴ by mistake:<br>(8/9, 1/18, 1/18) → <b class="red">f̂ ≈ 2.67</b>', { cls: 'take', w: 600, b: 4 });
  },
});

// ---------- 24 · Reported comparison: hierarchy and input budget ----------
TALK.slide(13, {
  fix: [["Keep the source label Ours rather than silently assigning an unverified SSG or MSG identity to that table row. ", "The paper does not say whether this row is SSG or MSG, so do not assign it one. "]],
  beats: [
    { cue: 'Reported ModelNet40 accuracy, PointNet++ Table 2. Read the input and point columns.' },
    { cue: 'Matched xyz, 1024 points: 89.2 to 90.7, +1.5 points.' },
    { cue: 'The 91.9 row changes two factors at once: normals and 5000 points.' },
    { cue: 'Propose the missing factorial experiment, holding architecture and recipe fixed.' },
  ],
  html: () => h.at(100, 130, h.table([
    ['Variant', 'Input', 'Points', 'Accuracy (%)'],
    ['PointNet vanilla', 'xyz, no T-Nets', '1024', '87.2'],
    ['PointNet', 'xyz', '1024', '89.2'],
    ['PointNet++ (as reported)', 'xyz', '1024', '90.7'],
    ['PointNet++ with normals (as reported)', 'xyz + normals', '5000', '91.9'],
  ], { num: [2, 3], style: 'font-size:29px' })) +
    `<div class="abs" style="left:90px;top:224px;width:1080px;height:118px;border:2px solid var(--accent);border-radius:8px"${h.rv(1, 2)}></div>` +
    h.at(1200, 245, '+1.5', { cls: 'huge acc', b: 1, e: 2 }) +
    `<div class="abs" style="left:90px;top:342px;width:1080px;height:62px;border:2px solid var(--red);border-radius:8px"${h.rv(2, 3)}></div>` +
    h.at(1200, 350, 'two factors', { cls: 'take red', b: 2, e: 3 }) +
    h.at(100, 560, h.table([['', 'xyz', 'xyz + normals'], ['1024 points', '90.7', '?'], ['5000 points', '?', '91.9']], { num: [1, 2], style: 'font-size:32px' }), { b: 3 }) +
    h.at(760, 600, 'Two missing cells separate the<br>point budget from the normals.', { cls: 'take', b: 3 }),
});
})();
