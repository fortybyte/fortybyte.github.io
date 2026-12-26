'use strict';

function reveal(s,k,html){
  const alpha=k===0?1:ramp(s,k-1,k);
  return alpha>0 ? `<div data-reveal="${k}" style="opacity:${alpha}">${html}</div>` : '';
}


Object.assign(window.Compact = window.Compact || {}, (() => {
  const coral = '#ff8e7e', blue = '#79c7ff';
  const X = v => 210 + (v - .5) * 700 / 6;
  const Y = p => 570 - 400 * p;
  const circle = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="${coral}"/>`;
  const diamond = (x, y) => `<path d="M${x} ${y - 19}l19 19-19 19-19-19z" fill="${blue}"/>`;
  const label = (x, y, words, color = ink, anchor = 'middle') =>
    `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-family="Fira Sans" font-size="32">${words}</text>`;
  const line = (x1, y1, x2, y2, color, extra = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="3" ${extra}/>`;
  const svg = marks =>
    `<svg viewBox="0 0 1600 900" width="1600" height="900" style="position:absolute;left:0;top:0">${marks}</svg>`;

  function graph(failLabel, passLabel, unknown = 1, draw = 0) {
    let g = line(210, 130, 210, 600, muted) + line(210, 600, 920, 600, muted);
    for (const [v, words] of [[0, failLabel], [1, passLabel]]) {
      g += line(200, Y(v), 210, Y(v), muted) + label(190, Y(v) + 11, words, ink, 'end');
    }
    g += label(565, 688, 'Hours studied');
    g += line(X(4), 600, X(4), Y(1) + 26, yellow, 'stroke-dasharray="10 9"');

    if (draw > 0) {
      const curve = Array.from({ length: 121 }, (_, i) => {
        const x = .5 + i / 20;
        return `${i ? 'L' : 'M'}${X(x)} ${Y(sigmoid(2 * x - 7))}`;
      }).join('');
      g += `<path d="${curve}" fill="none" stroke="#fff" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - draw}"/>`;
    }

    for (let x = 1; x <= 6; x++) {
      g += line(X(x), 600, X(x), 610, muted) + label(X(x), 640, x);
      g += `<g data-case="${x}">${x < 4 ? circle(X(x), Y(0)) : diamond(X(x), Y(1))}</g>`;
    }

    if (unknown > 0) {
      g += `<g opacity="${unknown}"><circle cx="${X(4)}" cy="${Y(.5)}" r="29" fill="#111" stroke="${yellow}" stroke-width="3"/><text x="${X(4)}" y="${Y(.5) + 15}" fill="${yellow}" text-anchor="middle" font-family="Fira Sans" font-size="44">?</text></g>`;
    }
    return svg(g);
  }

  function opening(s) {
    const R = 1220;
    return reveal(s, 0,
      graph('Fail', 'Pass')
      + note(280, 'A student studied', 46, 1, ink, R)
      + note(350, 'for 4 hours.', 46, 1, ink, R)
      + note(420, 'Will they pass?', 46, 1, ink, R));
  }

  function expanded(s) {
    const lift = ramp(s, 0, .5);
    return reveal(s, 0, eq(lerp(430, 205, lift), T`\begin{gathered}P(\text{pass}\mid\text{hours},\,\text{quiz})\\[8pt]=\dfrac{1}{1+\exp\bigl(-(-4+0.8\times\text{hours}+0.3\times\text{quiz})\bigr)}\end{gathered}`, 46))
      + reveal(s, 1, eq(420, T`P(\text{pass}\mid 4,6)=\dfrac{1}{1+\exp\bigl(-(-4+0.8\times4+0.3\times6)\bigr)}`, 42, ramp(s, .5, 1)))
      + reveal(s, 2, eq(548, T`-4+0.8\times4+0.3\times6=1`, 46))
      + reveal(s, 3, eq(682, T`P(\text{pass}\mid 4,6)=\dfrac{1}{1+\exp(-1)}\approx0.731`, 46, 1, yellow));
  }

  function predict(s, a) {
    const t = Math.max(.1, Math.min(.9, Number(a?.t ?? .5)));
    const p = sigmoid(1);
    const R = 1228;
    const unknown = 1 - ramp(s, 2, 2.3);
    const draw = ramp(s, 2.3, 2.9);
    const general = 1 - ramp(s, 3, 3.45);
    const rule = ramp(s, 3.5, 4);

    const thresholdMarks = svg(
      line(210, Y(t), 920, Y(t), pink, 'stroke-dasharray="14 8"')
      + line(198, Y(t), 210, Y(t), pink)
      + label(222, Y(t) - 13, `t = ${fmt(t, 2)}`, pink, 'start'));

    return reveal(s, 0,
        graph('Fail 0', 'Pass 1', unknown, draw)
        + eq(165, T`z=wx+b`, 48, general, ink, R))
      + reveal(s, 1, eq(295, T`p=\sigma(z)=\frac{1}{1+e^{-z}}`, 46, general, ink, R))
      + reveal(s, 2, eq(435, T`z=2(4)-7=1`, 48, 1, ink, R))
      + reveal(s, 3,
        svg(`<circle cx="${X(4)}" cy="${Y(p)}" r="13" fill="${yellow}"/>`)
        + eq(540, T`p(4)\approx0.731`, 52, 1, yellow, R))
      + reveal(s, 4,
        thresholdMarks
        + eq(235, T`\hat y=\begin{cases}1&\text{if }p>t\\0&\text{otherwise}\end{cases}`, 46, rule, ink, R))
      + reveal(s, 5, note(648, p > t ? 'Predict pass' : 'Predict fail', 60, 1, yellow, R));
  }

  return { opening, expanded, predict };
})());


Object.assign(window.Compact=window.Compact||{},(()=>{
const blue='#79c7ff', coral='#ff8e7e';
const svg=body=>`<svg viewBox="0 0 1600 900" style="position:absolute;inset:0;width:100%;height:100%">${body}</svg>`;
const line=(x1,y1,x2,y2,c,w=3,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
const diamond=(x,y)=>`<path d="M${x} ${y-14}L${x+14} ${y}L${x} ${y+14}L${x-14} ${y}Z" fill="${blue}"/>`;
const circle=(x,y)=>`<circle cx="${x}" cy="${y}" r="18" fill="none" stroke="${coral}" stroke-width="5"/>`;
const step=(s,k,draw)=>reveal(s,k,k===0||s>k-1?draw():'');

function loss(s,a){
  const p=Math.min(.95,Math.max(.05,a?.p??.8));
  const X=q=>220+740*q, Y=v=>600-75*v;
  const curve=(fn,c,dash='')=>{
    const pts=Array.from({length:121},(_,i)=>{const v=i/30;return `${X(fn(v))},${Y(v)}`;}).join(' ');
    return `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="${dash}"/>`;
  };
  return step(s,0,()=>
      note(120,'Binary cross-entropy (BCE)',46)
      +eq(200,T`\ell(y,p)=-y\ln p-(1-y)\ln(1-p)`,48))
    +step(s,1,()=>{
      let g=line(220,600,960,600,muted)+line(220,600,220,300,muted);
      [0,2,4].forEach(v=>g+=line(210,Y(v),220,Y(v),muted));
      [0,1].forEach(q=>g+=line(X(q),600,X(q),610,muted));
      g+=curve(v=>Math.exp(-v),blue)+line(1010,345,1090,345,blue,6)+diamond(1050,345);
      return svg(g)
        +note(265,'loss',34,1,ink,220)
        +[0,2,4].map(v=>note(Y(v),String(v),32,1,muted,180)).join('')
        +note(628,'0',32,1,muted,X(0))+note(628,'1',32,1,muted,X(1))
        +eq(600,'p',42,1,ink,995)
        +eq(345,T`y=1:\;\;-\ln p`,44,1,blue,1300);
    })
    +step(s,2,()=>{
      const pass=-Math.log(p);
      return svg(line(X(p),600,X(p),300,yellow,3)+diamond(X(p),Y(pass)))
        +eq(670,`p=${p.toFixed(2)}`,39,1-ramp(s,3,3.6),yellow,X(.5))
        +eq(425,T`-\ln p\approx`,42,1,ink,1240)+eq(425,fmt(pass,3),46,1,yellow,1420);
    })
    +step(s,3,()=>
      svg(curve(v=>1-Math.exp(-v),coral,'14 10')+line(1010,510,1090,510,coral,6,'14 10')+circle(1050,510))
      +eq(510,T`y=0:\;\;-\ln(1-p)`,44,1,coral,1320))
    +step(s,4,()=>{
      const fail=-Math.log(1-p);
      return svg(circle(X(p),Y(fail)))
        +eq(590,T`-\ln(1-p)\approx`,42,1,ink,1220)+eq(590,fmt(fail,3),46,1,yellow,1430);
    });
}

function likelihood(s){
  return step(s,0,()=>eq(165,T`P(y_i\mid x_i)=p_i^{\,y_i}(1-p_i)^{1-y_i}`,50))
    +step(s,1,()=>eq(320,T`\mathrm{Lik}(w,b)=\prod_{i=1}^{n}p_i^{\,y_i}(1-p_i)^{1-y_i}`,48))
    +step(s,2,()=>eq(500,T`L(w,b)=-\frac{1}{n}\ln \mathrm{Lik}(w,b)`,48))
    +step(s,3,()=>eq(678,T`L(w,b)=\frac{1}{n}\sum_{i=1}^{n}\ell(y_i,p_i)`,48));
}

function chain(s){
  return step(s,0,()=>eq(180,T`\frac{d\ell}{dp}=-\frac{y}{p}+\frac{1-y}{1-p}`,48,1,ink,480))
    +step(s,1,()=>eq(180,T`\frac{dp}{dz}=p(1-p)`,48,1,ink,1140))
    +step(s,2,()=>eq(360,T`\frac{d\ell}{dz}=\left(-\frac{y}{p}+\frac{1-y}{1-p}\right)p(1-p)`,50))
    +step(s,3,()=>eq(530,T`\frac{d\ell}{dz}=-y(1-p)+(1-y)p`,50))
    +step(s,4,()=>eq(695,T`\frac{d\ell}{dz}=p-y`,55,1,yellow));
}

function gradient(s){
  return step(s,0,()=>eq(180,T`r_i=p_i-y_i`,52))
    +step(s,1,()=>eq(385,T`\frac{\partial L}{\partial w}=\frac{1}{n}\sum_{i=1}^{n}r_i x_i`,48,1,ink,480))
    +step(s,2,()=>eq(385,T`\frac{\partial L}{\partial b}=\frac{1}{n}\sum_{i=1}^{n}r_i`,48,1,ink,1120))
    +step(s,3,()=>eq(620,T`w\leftarrow w-\eta\,\frac{\partial L}{\partial w}`,48,1,ink,480))
    +step(s,4,()=>eq(620,T`b\leftarrow b-\eta\,\frac{\partial L}{\partial b}`,48,1,ink,1120));
}

return {loss,likelihood,chain,gradient};
})());


Object.assign(window.Compact=window.Compact||{},(()=>{
const svg=body=>`<svg viewBox="0 0 1600 900" style="position:absolute;left:0;top:0;width:1600px;height:900px">${body}</svg>`;
const mark=(x,y,c)=>c
  ?`<path d="M${x} ${y-16}L${x+16} ${y}L${x} ${y+16}L${x-16} ${y}Z" fill="#79c7ff"/>`
  :`<circle cx="${x}" cy="${y}" r="13" fill="#ff8e7e"/>`;

function step(s){
  const cols=[170,305,430,570,720],ys=[350,440,530];
  const heads=[T`x\,\text{(h)}`,'y','p','r=p-y','rx'];
  const rows=[
    ['1','0','0.5','0.5','0.5'],
    ['2','0','0.5','0.5','1'],
    ['5','1','0.5','-0.5','-2.5']
  ];
  const column=j=>eq(260,heads[j],40,1,muted,cols[j])+rows.map((r,i)=>eq(ys[i],r[j],42,1,ink,cols[j])).join('');
  const marks=svg(rows.map((r,i)=>mark(265,ys[i],+r[1])).join(''));

  let h=reveal(s,0,column(0));
  h+=reveal(s,1,marks+column(1));
  h+=reveal(s,2,eq(150,T`(w,b)=(0,0)`,48,1,ink,445));
  h+=reveal(s,3,column(2));
  h+=reveal(s,4,column(3));
  h+=reveal(s,5,column(4));
  h+=reveal(s,6,eq(630,T`L\approx0.693`,46,1,ink,445));
  h+=reveal(s,7,eq(180,T`\frac{\partial L}{\partial w}=-\frac13`,44,1,ink,1170));
  h+=reveal(s,8,eq(315,T`\frac{\partial L}{\partial b}=\frac16`,44,1,ink,1170));
  h+=reveal(s,9,eq(430,T`\eta=0.6`,46,1,ink,1170));
  h+=reveal(s,10,eq(525,T`w'=0-0.6\left(-\tfrac13\right)=0.2`,44,1,yellow,1170));
  h+=reveal(s,11,eq(615,T`b'=0-0.6\left(\tfrac16\right)=-0.1`,44,1,yellow,1170));
  h+=reveal(s,12,eq(725,T`p'\approx(0.525,\;0.574,\;0.711)`,46,1,yellow,1170));
  h+=reveal(s,13,eq(725,T`L'\approx0.647`,46,1,yellow,445));
  return h;
}

function penalty(s){
  const X=v=>170+v*600/7,Y=p=>650-p*370;
  const curve=(k,color)=>{
    let d='';
    for(let i=0;i<=280;i++){
      const v=i/40;
      d+=`${i?'L':'M'}${X(v)} ${Y(sigmoid(k*(2*v-7)))}`;
    }
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="5"/>`;
  };
  const line=(x1,y1,x2,y2,color,width=2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/>`;
  let g=line(170,650,770,650,muted)+line(170,650,170,265,muted);
  g+=curve(1,ink)+curve(4,teal);
  for(let v=1;v<=6;v++){
    g+=line(X(v),650,X(v),660,muted)+mark(X(v),Y(v>3?1:0),v>3);
  }
  g+=line(260,210,310,210,ink,5)+line(510,210,560,210,teal,5);

  let graph=svg(g);
  graph+=eq(135,T`p=\sigma\big(k(2x-7)\big)`,46,1,ink,470);
  graph+=eq(210,'k=1',42,1,ink,370)+eq(210,'k=4',42,1,teal,620);
  for(let v=1;v<=6;v++)graph+=eq(695,String(v),39,1,muted,X(v));
  graph+=eq(280,'1',39,1,muted,135)+eq(650,'0',39,1,muted,135)+eq(465,'p',44,1,ink,120);
  graph+=eq(750,T`x\,\text{(h)}`,39,1,muted,470);

  let h=reveal(s,0,graph);
  h+=reveal(s,1,note(215,'L2 regularization',46,1,ink,1170)
    +eq(345,T`J=L_{\mathrm{BCE}}+\frac{\lambda}{2}\lVert w\rVert_2^2`,48,1,ink,1170));
  h+=reveal(s,2,eq(495,T`\nabla_wJ=\nabla_wL_{\mathrm{BCE}}+\lambda w`,46,1,ink,1170));
  h+=reveal(s,3,eq(620,T`\partial_bJ=\partial_bL_{\mathrm{BCE}}`,46,1,ink,1170));
  return h;
}

return {step,penalty};
})());


Object.assign(window.Compact = window.Compact || {}, (() => {
  const columns = [450, 1150];
  const line = (x1, y1, x2, y2, color, width = 4) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/>`;
  const drawing = body =>
    `<svg viewBox="0 0 1600 900" width="1600" height="900" style="position:absolute;left:0;top:0">${body}</svg>`;

  function probability(s, k, cx, name, features, event, p, t, action) {
    const left = cx - 280;
    const px = lerp(left, left + 560, p);
    const tx = lerp(left, left + 560, t);

    const model = drawing(
        line(left, 510, left + 560, 510, muted)
        + line(left, 498, left, 522, muted)
        + line(left + 560, 498, left + 560, 522, muted)
        + line(px, 456, px, 510, yellow)
        + `<circle cx="${px}" cy="456" r="11" fill="${yellow}"/>`
      )
      + note(135, name, 52, 1, ink, cx)
      + note(215, features, 36, 1, muted, cx)
      + eq(370, T`p=P(\text{${event}})=${p.toFixed(2)}`, 40, 1, yellow, cx)
      + note(555, '0', 32, 1, muted, left)
      + note(555, '1', 32, 1, muted, left + 560);

    const threshold = drawing(
        line(tx, 510, tx, 576, ink)
        + line(tx - 12, 576, tx + 12, 576, ink)
      )
      + eq(612, T`t=${t.toFixed(2)}`, 39, 1, ink, tx);

    const decision = eq(725, T`p${p < t ? '<' : '>'}t\;\to\;\text{${action}}`, 44, 1, yellow, cx);

    return reveal(s, k, model)
      + reveal(s, k + 1, threshold)
      + reveal(s, k + 2, decision);
  }

  function uses(s) {
    return probability(s, 0, columns[0], 'Spam', 'Sender, subject words', 'spam', 0.92, 0.95, 'Inbox')
      + probability(s, 3, columns[1], 'Churn', 'Tenure, recent usage', 'cancel in 30 days', 0.36, 0.30, 'Outreach');
  }

  function compare(s) {
    const [a, b] = columns;

    return reveal(s, 0,
        note(180, 'Linear regression', 52, 1, ink, a)
        + eq(325, T`E[\text{score}\mid x=4]`, 52, 1, ink, a)
        + eq(450, T`68\ \text{points}`, 55, 1, yellow, a))
      + reveal(s, 1,
        note(580, 'Squared error', 44, 1, ink, a)
        + eq(660, T`(\text{score}-\text{prediction})^2`, 44, 1, ink, a))
      + reveal(s, 2,
        note(180, 'Logistic regression', 52, 1, ink, b)
        + eq(325, T`P(\text{score}\geq70\mid x=4)`, 52, 1, ink, b)
        + eq(450, T`73.1\%`, 55, 1, yellow, b))
      + reveal(s, 3,
        note(580, 'Binary cross-entropy', 44, 1, ink, b));
  }

  return { uses, compare };
})());

Compact.references = () => `<section id="sources"><h1>References and credits</h1>
  <div id="bibliography" role="region" aria-label="References"></div>
  <div class="credits" style="inset:490px 0 auto">
    <p><i>Logistic Regression: Whiteboard Lecture</i>, pp. 1–8. Study hours, training calculations and application thresholds adapted for class.</p>
    <p>Graphics by Claude CLI. <a href="fonts/OFL.txt">Fira Sans</a>, <a href="katex/LICENSE">KaTeX</a> and <a href="katex/FONT-LICENSE">math fonts</a>.</p>
  </div></section>`;
