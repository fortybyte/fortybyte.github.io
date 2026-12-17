'use strict';
(() => {
  const $=s=>document.querySelector(s), svgNS='http://www.w3.org/2000/svg';
  const {raw,plans,sample}=PPI, D=PPI_DATA, L=PPI_SLIDES;
  const [a,b]=D.cells.map(raw);
  const S=$('#scene'), entry=$('#entry'), frame=$('#frame'), plate=$('#plate'),
        ctrl=$('#controls'), detector=$('#specimen'), detritus=$('#debris');
  const colors={ink:'var(--ink)',faint:'var(--faint)',axis:'var(--axis)',grid:'var(--grid)',
    ground:'var(--ground)',slate:'var(--slate)',teal:'var(--teal)',pink:'var(--pink)',
    yellow:'var(--yellow)',red:'var(--red)',blue:'var(--blue)'};
  const ns=x=>x.toLocaleString('en-US');
  const pc=(x,d=2)=>(100*x).toFixed(d)+'%';
  const pp=(x,d=2)=>(100*x).toFixed(d);
  const sign=(x,d=2)=>(x>=0?'+':'−')+pp(Math.abs(x),d);
  const mix=(a,b,t)=>a+(b-a)*t;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let root=null, index=0, chartIndex=0, price=1, overlap=0, sliderKey='', offset={x:0,y:0,k:1};
  let anim=0, sceneTick=0, counterNow=b.q*b.M, counterActive=false;
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function el(tag,a={}, parent=root){
    const e=document.createElementNS(svgNS,tag);
    for(const [k,v] of Object.entries(a)) if(v!==undefined&&v!==null) e.setAttribute(k,String(v));
    parent?.appendChild(e);return e;
  }
  function canvas(label){
    S.replaceChildren();
    root=el('svg',{viewBox:'0 0 1280 720',role:'img','aria-label':label},S);
    return root;
  }
  function t(x,y,s,{size=30,c='ink',anc='start',w=400,op=1,cl}={},p=root) {
    const e=el('text',{x,y,'font-size':size,fill:colors[c]||c,'text-anchor':anc,'font-weight':w,opacity:op,class:cl},p);
    e.textContent=s;return e;
  }
  function rect(x,y,w,h,c='grid',more={},p=root){return el('rect',{x,y,width:Math.max(0,w),height:h,fill:colors[c]||c,...more},p);}
  function ln(x1,y1,x2,y2,c='axis',w=2,dash,more={},p=root){
    return el('line',{x1,y1,x2,y2,stroke:colors[c]||c,'stroke-width':w,'stroke-dasharray':dash,...more},p);
  }
  function circle(x,y,r,c='teal',more={},p=root){return el('circle',{cx:x,cy:y,r,fill:colors[c]||c,...more},p);}
  function diamond(x,y,r,c){return el('path',{d:`M${x} ${y-r}l${r} ${r}l${-r} ${r}l${-r} ${-r}Z`,fill:colors[c]||c});}
  function path(points,c='teal',w=3,dash){return el('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:colors[c]||c,'stroke-width':w,'stroke-dasharray':dash,'stroke-linecap':'round','stroke-linejoin':'round'});}
  function arrow(x1,y1,x2,y2,c='teal',w=3){
    ln(x1,y1,x2,y2,c,w);
    if(Math.hypot(x2-x1,y2-y1)<9) return;
    const h=Math.atan2(y2-y1,x2-x1), m=12;
    path([[x2-m*Math.cos(h-.52),y2-m*Math.sin(h-.52)],[x2,y2],[x2-m*Math.cos(h+.52),y2-m*Math.sin(h+.52)]],c,w);
  }
  function formula(latex,y,size=42,opts={}){
    const e=document.createElement('div');e.className='math';
    e.style.top=y+'px';e.style.fontSize=size+'px';
    if(opts.left!==undefined){e.style.left=opts.left+'px';e.style.width=opts.width+'px';}
    if(opts.className) e.classList.add(opts.className);
    S.appendChild(e);
    katex.render(latex,e,{throwOnError:true,displayMode:true,strict:'ignore'});
  }
  function ruleAxis({lo,hi,marks,x0=265,x1=1140,y=550,fmt=q=>q,lab,full=false}){
    const sx=q=>x0+(q-lo)/(hi-lo)*(x1-x0);
    ln(x0,y,x1,y,'axis',2);
    marks.forEach(q=>{
      if(full) ln(sx(q),138,sx(q),y,'grid',1);
      ln(sx(q),y,sx(q),y+9,'axis',2);t(sx(q),y+37,fmt(q),{anc:'middle',size:24,c:'faint'});
    });
    if(lab)t((x0+x1)/2,y+77,lab,{anc:'middle',size:25,c:'faint'});
    return sx;
  }
  function stagePlace(){
    const r=frame.getBoundingClientRect();
    const k=Math.min(r.width/1280,r.height/720);
    offset={x:(r.width-k*1280)/2,y:(r.height-k*720)/2,k};
    plate.style.transform=`translate(${offset.x}px,${offset.y}px) scale(${k})`;
    placeControl();
  }
  function placeControl(){
    if(ctrl.hidden)return;
    const {x,y,k}=offset,w=Math.min(window.innerWidth-32,670*k+64);
    ctrl.style.width=w+'px';ctrl.style.left=(x+640*k-w/2)+'px';
    ctrl.style.top=(y+677*k-24)+'px';
  }
  function control(which, spec){
    if(!spec){ctrl.hidden=true;ctrl.replaceChildren();sliderKey='';return;}
    const {label,min,max,step,value,onInput,short,long}=spec;
    let input=ctrl.querySelector('input');
    if(which!==sliderKey||!input){
      ctrl.replaceChildren();sliderKey=which;
      const lab=document.createElement('label');lab.htmlFor='scientific-control';lab.textContent=label;
      input=document.createElement('input');input.type='range';input.id='scientific-control';
      ctrl.append(lab,input,document.createElement('output'));
    }
    ctrl.hidden=false;
    const output=ctrl.querySelector('output');
    input.min=min;input.max=max;input.step=step;input.value=value;
    const update=v=>{output.textContent=short(v);input.setAttribute('aria-valuetext',long(v));};
    update(value);
    input.oninput=()=>{const v=input.valueAsNumber;update(v);onInput(v);};
    placeControl();
  }
  const titleAnim=continuousEntry((p)=>{
    const title=$('#talk-title');
    title.style.opacity=Math.max(0,1-p/.095);
    title.style.transform=`translateX(${-55*p}px)`;
    const box=(im,x,y,w,h,op)=>Object.assign(im.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',opacity:op});
    // The specimen is one DOM image throughout; only its bounds change.
    box(detector,mix(683,98,p),mix(63,101,p),mix(500,477,p),mix(586,473,p),1);
    box(detritus,mix(835,690,p),mix(193,120,p),mix(375,475,p),mix(334,430,p),Math.max(0,(p-.42)/.58));
    entry.dataset.progress=p.toFixed(6);
  });
  function hero(v,from,seek){
    entry.hidden=false;
    S.replaceChildren();
    $('#specimen-key').hidden=v!==2;
    if(v===0){
      $('#talk-title').hidden=false;
      if(seek || from<0 || from>2) titleAnim.seek(0);else titleAnim.to(0,1450);
    }else{
      if(v===1 && from===0 && !seek){
        $('#talk-title').hidden=false;
        titleAnim.to(1,1450,()=>{if(index===1) $('#talk-title').hidden=true;});
      }else{
        titleAnim.seek(1);
        $('#talk-title').hidden=true;
      }
    }
  }
  function ledger(v) {
    canvas('2014 archived IFCB records and fixed classifier predictions');
    const x0=125,y0=199,cols=67,rows=24,d=12.2, side=9.2,count=cols*rows,num=Math.round(b.q*count);
    const shuffleKey=i=>{let x=Math.imul(i+19,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;};
    const flagged=new Set([...Array(count).keys()].sort((p,q)=>shuffleKey(p)-shuffleKey(q)).slice(0,num));
    t(120,126,'2014',{size:39,w:600,c:'teal'});
    for(let i=0;i<count;i++) {
      const show=v>0&&flagged.has(i);
      rect(x0+(i%cols)*d,y0+Math.floor(i/cols)*d,side,side,show?'teal':'grid',{rx:1,opacity:show?0.92:0.8});
    }
    t(966,215,'Archive',{size:25,c:'faint'});
    t(966,281,ns(b.M),{size:62,w:600});
    t(966,331,'images',{size:24,c:'faint'});
    if(v>0){
      t(966,377,'Model positives',{size:25,c:'teal'});
      t(966,441,ns(b.fp+b.tp),{size:54,w:600,c:'teal'});
      t(966,491,pc(b.q,3),{size:27,c:'teal'});
    }
    if(v>1){
      ln(124,548,935,548,'grid',2);
      t(125,591,'Hand labels',{size:28,c:'pink'});
      t(315,591,'? / '+ns(b.M),{size:31,c:'pink',w:600});
    }
    t(125,506,'Relative share',{size:20,c:'faint'});
  }
  function matrix(v) {
    canvas(v?'2014 confusion table: 2,738 false alarms and 4,208 misses':'2014 agreement between human labels and classifier');
    const xx=[354,686],yy=[237,408], ws=306,hs=140;
    t(107,103,'Archive check',{size:29,c:'yellow',w:600});
    t(674,104,'Classifier',{size:32,anc:'middle',w:600,c:'teal'});
    t(507,183,'Detritus (0)',{size:26,anc:'middle',c:'faint'});
    t(839,183,'Plankton (1)',{size:26,anc:'middle',c:'faint'});
    t(106,189,'Hand label',{size:26,c:'pink'});
    t(109,317,'Detritus (0)',{size:27,c:'faint'});
    t(109,489,'Plankton (1)',{size:27,c:'faint'});
    [b.tn,b.fp,b.fn,b.tp].forEach((count,i)=>{
      const diag=i===0||i===3, x=xx[i%2],y=yy[i>>1], tone=v===0?(diag?'teal':'axis'):(diag?'axis':'red');
      rect(x,y,ws,hs,'slate',{stroke:colors[tone],'stroke-width':diag===!v?3:1.3,rx:5});
      if(diag||v>0)t(x+153,y+77,ns(count),{size:45,anc:'middle',w:600,c:diag&&!v?'teal':tone});
      if(v&&!diag)t(x+153,y+120,i===1?'False alarm (−1)':'Miss (+1)',{anc:'middle',c:'red',size:24});
    });
    if(v===0){
      t(673,628,pc(b.acc,2)+' agreement',{size:40,c:'yellow',anc:'middle',w:600});
    }
  }
  function balance(prev,seek,tick){
    canvas('Reconcile 22,068 predicted positives with 4,208 misses and 2,738 false alarms');
    const start=b.fp+b.tp, high=start+b.fn, target=high-b.fp;
    const sx=ruleAxis({lo:18000,hi:28000,marks:[18000,20000,22000,24000,26000,28000],x0:217,x1:1090,y:536,fmt:ns,lab:'Plankton images',full:true});
    const bx=sx(start),hx=sx(high),tx=sx(target);
    ln(bx,306,bx,526,'teal',2,'7 7');
    t(bx,180,ns(start),{size:49,c:'teal',anc:'middle',w:600});
    t(bx,228,'Classifier',{size:26,c:'teal',anc:'middle'});
    arrow(bx,277,hx,277,'pink',4);
    t((bx+hx)/2,259,'+'+ns(b.fn)+' misses',{size:26,anc:'middle',c:'pink'});
    arrow(hx,335,tx,335,'red',4);
    t((hx+tx)/2,380,'−'+ns(b.fp)+' false alarms',{size:26,anc:'middle',c:'red'});
    const le=ln(bx,400,bx,532,'yellow',3), dot=circle(bx,436,9,'yellow');
    const mark=t(bx,493,'',{size:37,anc:'middle',c:'yellow',w:600});
    const set=x=>{
      counterNow=x;
      le.setAttribute('x1',sx(x));le.setAttribute('x2',sx(x));dot.setAttribute('cx',sx(x));
      mark.setAttribute('x',sx(x));mark.textContent=ns(Math.round(x));mark.dataset.value=String(x);
    };
    if(seek||motion.matches){set(target);return;}
    const begin=performance.now();
    let base=counterActive && L[prev]?.scene==='balance'?counterNow:start;
    counterActive=true;
    function step(now){
      if(tick!==sceneTick){counterActive=false;return;}
      let p=Math.min(1,(now-begin)/1900);
      const m=p<.5?mix(base,high,p/.5):mix(high,target,(p-.5)/.5);
      set(m);
      if(p<1) anim=requestAnimationFrame(step); else counterActive=false;
    }
    set(base);anim=requestAnimationFrame(step);
  }
  function pair(v){
    const k=v===3?1:0, aud=D.audits[k].cells, evals=sample(aud,b);
    canvas(`Representative 2014 audit draw ${k+1}, 40 images`);
    t(98,82,`Draw ${k+1}`,{size:31,c:'faint'});
    t(1185,82,'n = 40',{size:28,anc:'end',c:'faint'});
    const x=163, y=131,step=98;
    aud.forEach((k,i)=>{
      const py=y+Math.floor(i/10)*78, px=x+(i%10)*step, f=k&1, yv=k>>1;
      rect(px,py,77,64,'slate',{stroke:colors.grid,rx:3,'stroke-width':1});
      t(px+23,py+40,String(f),{size:27,c:f?'teal':'faint',anc:'middle',w:f?600:400});
      ln(px+38,py+12,px+38,py+50,'grid',1);
      t(px+58,py+40,v?String(yv):'?',{size:27,c:!v?'axis':yv!==f?'red':yv?'pink':'faint',anc:'middle',w:yv?600:400});
      if(v&&yv!==f) rect(px,py,77,64,'none',{stroke:colors.red,'stroke-width':2.5,rx:3});
    });
    t(167,474,'Model  |  Hand label',{size:22,c:'faint'});
    if(v>=2){
      const row=[[evals.imp,'Model only','teal'],[evals.classic,'Labels only','pink'],[evals.ppi,'Residual corrected','yellow']];
      row.forEach(([p,lab,c],i)=>{
        const cx=231+407*i;
        t(cx,570,pc(p,3),{size:47,c,anc:'middle',w:600});
        t(cx,612,lab,{size:26,c,anc:'middle'});
      });
    }
  }
  function identity(v){
    canvas(v===2?'Finite-population variance of the residual-corrected sample mean':'A fixed classifier is a control variate');
    if(v===0){
      t(640,124,'2014 archive',{anc:'middle',c:'faint',size:31});
      formula(String.raw`\overline{Y}=\overline{F}+\overline{(Y-F)}`,235,57);
      ln(360,410,920,410,'grid',2);
      t(478,463,'All predictions',{anc:'middle',size:26,c:'teal'});
      t(797,463,'Mean signed error',{anc:'middle',size:26,c:'pink'});
    }else if(v===1){
      formula(String.raw`\widehat{\theta}_{\lambda}=\lambda \overline{F}_{\mathrm{all}}+\overline{(Y-\lambda F)}_{S}`,188,47);
      formula(String.raw`\mathbb{E}_S\,\widehat{\theta}_{\lambda}=\theta`,342,41);
      t(640,542,'S: simple random audit without replacement',{anc:'middle',size:29,c:'faint'});
    }else {
      formula(String.raw`\operatorname{Var}_S(\widehat{\theta}_{\lambda})=\frac{1-n/M}{n}\,S^2_{Y-\lambda F}`,145,44);
      formula(String.raw`\lambda^*=\frac{S_{Y,F}}{S_F^2}`,315,47);
      t(275,538,'0',{size:44,c:'pink',anc:'middle',w:600});
      t(275,580,'Labels only',{size:25,c:'pink',anc:'middle'});
      t(998,538,'1',{size:44,c:'teal',anc:'middle',w:600});
      t(998,580,'Full residual correction',{size:25,c:'teal',anc:'middle'});
    }
  }
  const xN=j=>184+148*j;
  const selected=()=>D.trials[chartIndex];
  const chartControl=()=>control('n',{label:'Audit size',min:0,max:D.trials.length-1,step:1,value:chartIndex,
    short:i=>ns(D.trials[i].n),long:i=>ns(D.trials[i].n)+' representative labels',
    onInput:i=>{chartIndex=i;const pos=L[index]; if(pos.scene==='spread')spread();else coverage(1);}});
  function repAxes({lo,hi,ticks,y0=180,y1=516,label,fmt}){
    const yy=v=>y1-(v-lo)/(hi-lo)*(y1-y0);
    ticks.forEach(v=>{
      ln(xN(0),yy(v),xN(6),yy(v),'grid',1);
      t(xN(0)-17,yy(v)+8,fmt(v),{size:21,c:'faint',anc:'end'});
    });
    ln(xN(0),y1,xN(6),y1,'axis',2);
    ln(xN(0),y0,xN(0),y1,'axis',2);
    D.trials.forEach(({n},i)=>t(xN(i),y1+38,ns(n),{size:22,c:'faint',anc:'middle'}));
    t(xN(0),99,label,{size:30,w:600});
    return yy;
  }
  function legend(x,y,c,s,shape='line'){
    if(shape==='dash')ln(x,y-8,x+32,y-8,c,3,'5 5');
    else if(shape==='circle')circle(x+16,y-8,6,c);
    else ln(x,y-8,x+32,y-8,c,4);
    t(x+43,y,s,{size:23,c});
  }
  function spread(){
    canvas(`Exact design-based root mean squared error at ${selected().n} audits`);
    const yy=repAxes({lo:0,hi:4.5,ticks:[0,1,2,3,4],label:'Exact RMSE (percentage points)',fmt:v=>v.toFixed(0)});
    const fixed=100*b.r;
    const data=D.trials.map((r)=>r.rmse.map(v=>100*v));
    ln(xN(chartIndex),152,xN(chartIndex),516,'axis',2,'4 6');
    path(data.map((row,i)=>[xN(i),yy(row[0])]),'pink',4);
    path(data.map((row,i)=>[xN(i),yy(row[1])]),'teal',4);
    ln(xN(0),yy(fixed),xN(6),yy(fixed),'yellow',3,'10 8');
    circle(xN(chartIndex),yy(data[chartIndex][0]),8,'pink');
    diamond(xN(chartIndex),yy(data[chartIndex][1]),9,'teal');
    legend(184,143,'pink','Labels only');legend(416,143,'teal','Residual corrected');legend(729,143,'yellow','Model only','dash');
    t(400,597,'Labels only '+data[chartIndex][0].toFixed(3),{size:24,c:'pink',anc:'middle'});
    t(663,597,'Corrected '+data[chartIndex][1].toFixed(3),{size:24,c:'teal',anc:'middle'});
    t(905,597,'Model only '+fixed.toFixed(3),{size:24,c:'yellow',anc:'middle'});
  }
  function coverage(v){
    if(!v){
      canvas('A perfect-agreement audit can give a zero-width approximate interval which misses the archive fraction');
      const sx=ruleAxis({lo:5.7,hi:8.2,marks:[6,6.5,7,7.5,8],x0:210,x1:1085,y:485,fmt:u=>u+'%',lab:'Plankton fraction'});
      const x0=sx(100*b.q), xt=sx(100*b.theta);
      ln(xt,224,xt,480,'teal',3,'7 6');
      t(xt,211,'Archive fraction',{size:28,c:'teal',anc:'middle'});
      diamond(x0,320,12,'red');
      t(x0,288,'Zero-width 95% Wald interval',{size:30,c:'red',anc:'middle'});
      t(x0,364,pc(b.q,3),{size:38,c:'red',anc:'middle',w:600});
      t(640,614,'No disagreements in '+pc(D.trials[0].none,1)+' of simple random audits of 40',{size:27,anc:'middle',c:'faint'});
      return;
    }
    canvas(`Coverage across 50,000 repeat audits at n = ${selected().n}`);
    const yy=repAxes({lo:.5,hi:1,ticks:[.5,.6,.7,.8,.9,1],label:'Coverage of nominal 95% Wald intervals',fmt:v=>pc(v,0)});
    const bin=D.trials.map(r=>r.cov);
    ln(xN(0),yy(.95),xN(6),yy(.95),'yellow',2,'7 7');
    t(1093,yy(.95)-8,'95%',{size:20,c:'yellow'});
    ln(xN(chartIndex),173,xN(chartIndex),516,'axis',2,'4 6');
    path(bin.map((r,i)=>[xN(i),yy(r[0])]),'pink',4);
    path(bin.map((r,i)=>[xN(i),yy(r[1])]),'teal',4);
    circle(xN(chartIndex),yy(selected().cov[0]),8,'pink');
    diamond(xN(chartIndex),yy(selected().cov[1]),10,'teal');
    legend(184,143,'pink','Labels only');legend(416,143,'teal','Residual corrected');
    t(373,598,'50,000 draws per audit size',{size:23,c:'faint',anc:'middle'});
    t(725,598,pc(selected().cov[0],1),{size:26,c:'pink',anc:'middle',w:600});
    t(890,598,pc(selected().cov[1],1),{size:26,c:'teal',anc:'middle',w:600});
  }
  function exact(){
    canvas('An exact conservative 95 percent population interval from two hypergeometric counts');
    const {plus,minus,bounds}=D.exact;
    const sx=ruleAxis({lo:0,hi:40000,marks:[0,10000,20000,30000,40000],x0:415,x1:1100,y:404,fmt:ns});
    const dy=[201,307];
    [plus,minus].forEach((range,i)=>{
      const label=i?'False alarms':'Misses',c=i?'red':'pink',y=dy[i];
      t(118,y+9,label,{size:32,c});t(118,y+45,'0 in 40',{size:23,c:'faint'});
      ln(sx(range[0]),y,sx(range[1]),y,c,8);
      ln(sx(range[0]),y-11,sx(range[0]),y+11,c,3);
      ln(sx(range[1]),y-11,sx(range[1]),y+11,c,3);
      t(sx(range[1]),y-26,ns(range[1]),{size:30,c,anc:'middle'});
    });
    t(757,473,'Population counts: two 97.5% exact intervals',{size:24,anc:'middle',c:'faint'});
    t(640,595,'95% conservative: '+pc(bounds[0],0)+' to '+pc(bounds[1],2),{size:50,w:600,c:'yellow',anc:'middle'});
  }
  function stratify(v){
    const groups=[{n:b.tn+b.fn,positive:b.fn,label:'Model says detritus',color:'pink'},
                  {n:b.fp+b.tp,positive:b.tp,label:'Model says plankton',color:'teal'}];
    const labels=40;
    const risk=(n0)=>Math.sqrt(groups.reduce((z,g,i)=>{
      const m=i?labels-n0:n0, p=g.positive/g.n, f=g.n/b.M;
      return z+f*f*(1-m/g.n)* (g.n/(g.n-1))*p*(1-p)/m;
    },0));
    if(v>=3){
      canvas('Retrospective design-based RMSE under different allocations across 40 labels.');
      const alloc=[20,Math.round(labels*groups[0].n/b.M),
        Array.from({length:labels-1},(_,j)=>j+1).reduce((a,n)=>risk(n)<risk(a)?n:a,1)];
      const sx=ruleAxis({lo:0,hi:3,marks:[0,1,2,3],x0:530,x1:1120,y:563,fmt:z=>z.toFixed(0),lab:'Exact RMSE (percentage points)',full:true});
      t(100,83,'Same 40 labels', {size:42,w:600});
      t(1163,138,'Error',{size:23,c:'faint'});
      const groupsNames=['Even split','By archive size','Oracle allocation'];
      alloc.forEach((m,i)=>{
        const y=227+i*119,c=i===2?'yellow':i===1?'teal':'pink', val=100*risk(m);
        t(98,y,groupsNames[i],{size:30,c});t(98,y+41,m+' / '+(labels-m),{size:28,c:'faint'});
        ln(sx(0),y,sx(val),y,c,7);circle(sx(val),y,9,c);t(1198,y+9,val.toFixed(2),{size:37,c,anc:'middle',w:600});
      });
      t(107,674,'Oracle uses error rates known only after the full label check.',{size:27,c:'faint'});
      return;
    }
    canvas(v?'Plankton rates within the two bins; the larger overlooked bin still contains thousands of positives.':'Study the sizes of the two prediction bins. How should forty labels be allocated?');
    t(90,99,v===0?'What could a flagged-only audit miss?':'Where should 40 labels go?',{size:56,w:600});
    groups.forEach((g,i)=>{
      const x=121+(i*580),y=222;
      t(x,y,g.label,{size:34,c:g.color});
      t(x,y+67,ns(g.n),{size:62,w:600,c:g.color});
      t(x,y+107,'archived images',{size:26,c:'faint'});
      rect(x,y+144,415,23,'grid',{rx:3});rect(x,y+144,415*g.n/b.M,23,g.color,{rx:3});
      if(v>0){
        t(x,y+245,pc(g.positive/g.n,2)+' hand-labeled plankton',{size:33,c:'yellow',w:600});
        t(x,y+284,ns(g.positive)+' positives when all labels are revealed',{size:25,c:'faint'});
      }
    });
    if(v===2) formula(String.raw`\widehat{\theta}=w_0\,\overline{Y}_{F=0}+w_1\,\overline{Y}_{F=1},\qquad w_h=N_h/N`,562,39);
    if(v===1)t(641,636,'An audit of only the flagged bin misses the larger bin.',{size:36,anc:'middle',w:600});
  }
  function years(v){
    if(v===0){
      canvas('2013 archived labels and the 2014 target are distinct sampling frames');
      for(const [cx,year,r,c] of [[344,2013,a,'pink'],[934,2014,b,'teal']]){
        t(cx,214,String(year),{size:82,w:600,c,anc:'middle'});
        ln(cx-195,285,cx+195,285,c,3);
        t(cx,386,ns(r.M),{size:67,w:600,anc:'middle'});
        t(cx,434,'images',{size:30,c:'faint',anc:'middle'});
      }
      t(344,534,'Historical audit',{size:31,c:'pink',anc:'middle'});
      t(934,534,'Target archive',{size:31,c:'teal',anc:'middle'});
      return;
    }
    if(v===1){
      canvas('Accuracy rises between years while the absolute error in the population fraction grows');
      const left=[263,615],right=[745,1107];
      t(419,176,'Image-level accuracy',{size:31,anc:'middle',w:600});
      t(922,176,'Absolute aggregate bias',{size:31,anc:'middle',w:600});
      t(922,216,'Percentage points',{size:22,c:'faint',anc:'middle'});
      const row=(r,year,y)=>{
        t(111,y+12,String(year),{size:31,w:600,c:'faint'});
        const lx=left[0]+(r.acc-.94)/.05*(left[1]-left[0]);
        const rx=right[0]+r.r/.0055*(right[1]-right[0]);
        ln(left[0],y,left[1],y,'grid',4);ln(left[0],y,lx,y,'teal',8);
        ln(right[0],y,right[1],y,'grid',4);ln(right[0],y,rx,y,'red',8);
        t(lx,y-28,pc(r.acc,2),{size:30,c:'teal',anc:'middle',w:600});
        t(rx,y-28,pp(r.r,3),{size:30,c:'red',anc:'middle',w:600});
      };
      row(a,2013,347);row(b,2014,505);
      t(262,569,'94%',{size:21,c:'faint',anc:'middle'});t(615,569,'99%',{size:21,c:'faint',anc:'middle'});
      t(745,569,'0',{size:21,c:'faint',anc:'middle'});t(1107,569,'0.55',{size:21,c:'faint',anc:'middle'});
      return;
    }
    canvas('The historical residual moves the estimate in the right direction but does not remove 2014 bias');
    const s=ruleAxis({lo:6.55,hi:7.24,marks:[6.6,6.7,6.8,6.9,7,7.1,7.2],x0:148,x1:1131,y:534,fmt:q=>q.toFixed(1)+'%',lab:'2014 plankton fraction',full:true});
    const p0=100*b.q,p1=100*(b.q+a.r),p2=100*b.theta;
    [[p0,'Classifier','teal'],[p1,'+ 2013 residual','pink'],[p2,'Archive labels','yellow']].forEach(([q,l,c],i)=>{
      const xx=s(q),y=225+i%2*120;
      ln(xx,y+76,xx,533,c,2,'6 5');
      t(xx,y,Number(q).toFixed(3)+'%',{size:37,c,anc:'middle',w:600});
      t(xx,y+39,l,{size:24,c,anc:'middle'});
    });
    arrow(s(p0),474,s(p1),474,'pink',5);ln(s(p1),492,s(p2),492,'red',3,'6 6');
    t((s(p1)+s(p2))/2,466,'−0.143 pp',{size:24,c:'red',anc:'middle',w:600});
  }
  function law(v){
    if(v===0){
      canvas('Label-shift inversion assumes class-conditional model outputs are stable');
      formula(String.raw`q_{14}=r_0(1-\theta_{14})+r_1\theta_{14}`,152,48);
      formula(String.raw`\widehat{\theta}_{14}=\frac{q_{14}-r_{0,13}}{r_{1,13}-r_{0,13}}`,328,48);
      t(640,554,'r₀: false-alarm rate      r₁: hit rate',{size:28,anc:'middle',c:'faint'});
      return;
    }
    if(v===1){
      canvas('Released false alarm rates and hit rates change across 2013 and 2014');
      const metrics=[['False-alarm rate',a.fpr,b.fpr,0,.03],['Hit rate',a.tpr,b.tpr,.78,.88]];
      metrics.forEach(([label,p13,p14,min,max],i)=>{
        const x0=128+626*i,x1=x0+421,y=387,s=v=>x0+(v-min)/(max-min)*(x1-x0);
        t((x0+x1)/2,208,label,{size:34,anc:'middle',w:600});
        ln(x0,y,x1,y,'axis',2); arrow(s(p13),y,s(p14),y,'red',4);
        circle(s(p13),y,10,'pink');diamond(s(p14),y,12,'teal');
        t(s(p13),y-41,pc(p13,2),{size:32,anc:'middle',c:'pink'});
        t(s(p14),y+70,pc(p14,2),{size:32,anc:'middle',c:'teal'});
        t(x0,y+34,pc(min,0),{size:22,anc:'middle',c:'faint'});t(x1,y+34,pc(max,0),{size:22,anc:'middle',c:'faint'});
      });
      circle(464,558,8,'pink');t(484,567,'2013',{size:26,c:'pink'});
      diamond(724,558,10,'teal');t(743,567,'2014',{size:26,c:'teal'});
      return;
    }
    const inv=(b.q-a.fpr)/(a.tpr-a.fpr);
    canvas('Substituting 2013 rates predicts 5.666 percent against 7.136 percent released labels; audit the target year');
    const s=ruleAxis({lo:5.3,hi:7.45,marks:[5.5,6,6.5,7],x0:239,x1:1175,y:507,fmt:q=>q.toFixed(1)+'%',lab:'2014 plankton fraction',full:true});
    [[inv,'2013 rate inversion','red'],[b.q,'Classifier','teal'],[b.theta,'Archive labels','yellow']].forEach(([q,l,c],i)=>{
      const xx=s(100*q),y=i===1?280:207;
      ln(xx,y+65,xx,499,c,2,'6 5');
      t(xx,y,pc(q,3),{size:33,c,anc:'middle',w:600});
      t(xx,y+37,l,{size:23,c,anc:'middle'});
    });
    t(640,636,'Check the rates in the target year.',{size:38,anc:'middle',c:'yellow',w:600});
  }
  const budgetOpts={B:4800,cY:32,cF:3};
  function caps(){
    canvas('Illustrative price card: one human label costs 32 units, real proxy F costs 3, modeled proxy G costs 1');
    t(640,107,'Illustrative prices',{size:29,c:'faint',anc:'middle'});
    const triples=[['Y','Hand label',32,'pink'],['F','Released classifier',3,'teal'],['G','Hypothetical classifier',1,'blue']];
    triples.forEach(([c,label,num,tone],i)=>{
      const x=260+380*i;
      t(x,283,c,{size:73,w:600,c:tone,anc:'middle'});
      t(x,340,label,{size:27,c:tone,anc:'middle'});
      t(x,465,String(num),{size:61,w:600,anc:'middle'});
      ln(x-122,486,x+122,486,'grid',2);
    });
    t(640,615,'Budget = 4,800 units',{size:35,c:'yellow',anc:'middle',w:600});
  }
  function overlapV(v){
    canvas('Hold each classifier marginal error fixed while changing the share of mistakes on the same rows');
    const left=361,right=1121, x=u=>left+u/.06*(right-left);
    const low=plans(b,budgetOpts),high=plans(b,{...budgetOpts,overlap:1});
    const fErr=low.onlyF+low.bothWrong,gErr=low.onlyG+low.bothWrong;
    function renderRow(y,label,box){
      t(124,y+9,label,{size:31,w:600});
      let start=0;
      const vals=[box.onlyF,box.bothWrong,box.onlyG];
      const labels=['F only','Both','G only'], cs=['teal','red','blue'];
      vals.forEach((u,i)=>{
        if(u<.0000001)return;
        rect(x(start),y-19,x(u)-x(0),38,cs[i],{rx:2});
        if(u>.008)t(x(start+u/2),y-32,labels[i],{size:22,c:cs[i],anc:'middle'});
        start+=u;
      });
      t(x(start)+12,y+10,pc(start,2),{size:25,c:'faint'});
    }
    if(v===0){
      const yvals=[267,420];
      [[fErr,'F','teal'],[gErr,'G','blue']].forEach(([u,l,c],i)=>{
        const y=yvals[i];
        t(140,y+14,l,{size:45,w:600,c});
        rect(left,y-20,x(u)-left,40,c,{rx:2});
        t(x(u)+20,y+12,pc(u,2),{size:31,c,w:600});
      });
    }else{
      renderRow(267,'Separate',low);
      renderRow(420,'Shared',high);
      t(640,141,`F: ${pc(fErr,2)} error       G: ${pc(gErr,2)} error`,{size:32,c:'faint',anc:'middle'});
    }
    ruleAxis({lo:0,hi:.06,marks:[0,.02,.04,.06],x0:left,x1:right,y:552,fmt:u=>pc(u,0),lab:v?'Images misclassified by F or G':'Images misclassified'});
  }
  function optimum(v){
    canvas(v?'Covariance controls the useful weight in a multi-proxy estimator':'Two disjoint random batches of labeled and proxy-only rows');
    if(!v){
      [[149,'Paired n',['Y','F','G']],[775,'Proxy-only m',['F','G']]].forEach(([x,lab,cols])=>{
        t(x,168,lab,{size:32,w:600});
        cols.forEach((c,i)=>{
          const tone=c==='Y'?'pink':c==='F'?'teal':'blue';
          const cx=x+72+104*i;
          t(cx,245,c,{size:41,anc:'middle',c:tone,w:600});
          for(let j=0;j<3;j++) rect(cx-30,272+j*42,60,27,tone,{opacity:.54,rx:3});
        });
      });
      formula(String.raw`\widehat{\theta}=\overline{Y}_{n}+\lambda^\top\big(\overline{Z}_{m}-\overline{Z}_{n}\big)`,502,44);
      return;
    }
    formula(String.raw`\operatorname{Var}(\widehat{\theta})=\frac{\operatorname{Var}(Y-\lambda^\top Z)}{n}+\frac{\operatorname{Var}(\lambda^\top Z)}{m}`,159,37);
    formula(String.raw`\lambda^*=\frac{m}{m+n}\,\Sigma_{ZZ}^{-1}\operatorname{Cov}(Z,Y)`,337,45);
    t(640,533,'Each proxy must earn its cost after the others.',{size:34,w:600,c:'yellow',anc:'middle'});
  }
  function frontier(v){
    let q=plans(b,{...budgetOpts,cG:price,overlap});
    const rows=q.out, xs=383, max=2.4, xe=945;
    const x=u=>xs+u/max*(xe-xs);
    const ord=(c)=>c==='FG'?'F + G':c==='Y'?'Labels only':c+' + labels';
    if(v===0){
      canvas('Four feasible acquisition strategies at a 4,800-unit budget. Compare before revealing estimates.');
      t(640,117,'4,800 units',{size:46,anc:'middle',c:'yellow',w:600});
      const names=['Labels only','F + labels','G + labels','F, G + labels'];
      names.forEach((name,i)=>{
        const y=246+i*91;
        t(259,y,name,{size:34,c:i===0?'pink':i===1?'teal':i===2?'blue':'ink'});
        ln(630,y-10,1051,y-10,'grid',3);
        t(1120,y,'?',{size:33,c:'faint',anc:'middle'});
      });
      return;
    }
    canvas(`Illustrative fixed-budget comparison. Best plan ${q.winner.code}; cost ${q.winner.cost}; error overlap ${pc(q.bothWrong,2)}`);
    const s=ruleAxis({lo:0,hi:max,marks:[0,.5,1,1.5,2,2.4],x0:xs,x1:xe,y:539,fmt:u=>u.toFixed(1),lab:'Minimum RMSE (percentage points)',full:true});
    t(93,85,'4,800 units',{size:32,w:600,c:'faint'});
    t(1038,85,'Paired n',{size:22,c:'faint',anc:'middle'});
    t(1190,85,'Proxy-only m',{size:22,c:'faint',anc:'middle'});
    if(v===2) t(652,85,'Shared mistakes: '+pc(q.bothWrong,2),{size:28,c:'red',anc:'middle',w:600});
    else t(661,85,'Separate mistakes',{size:27,c:'faint',anc:'middle'});
    rows.forEach((line,i)=>{
      const y=199+i*91, selected=q.winner.code===line.code;
      const c=selected?'yellow':line.code==='Y'?'pink':line.code==='F'?'teal':line.code==='G'?'blue':'ink';
      const p=100*Math.sqrt(line.var);
      const name=line.code==='FG'?'F, G + labels':ord(line.code);
      t(93,y+10,name,{size:30,w:selected?600:400,c});
      ln(s(0),y,s(p),y,c,selected?10:5);
      if(selected) diamond(s(p),y,11,c);else circle(s(p),y,7,c);
      t(s(p)+18,y+10,p.toFixed(3),{size:27,c,w:selected?600:400});
      t(1038,y+10,ns(line.n),{size:28,c,anc:'middle',w:selected?600:400});
      t(1190,y+10,ns(line.m),{size:28,c,anc:'middle',w:selected?600:400});
    });
  }
  function displayedPaper(){
    S.replaceChildren();
    S.append($('#paper-template').content.cloneNode(true));
  }
  function back(){
    canvas('Same archive. The direction of imbalance determines the model undercount.');
    const start=b.fp+b.tp,target=b.tp+b.fn;
    const s=ruleAxis({lo:21000,hi:24500,marks:[21000,22000,23000,24000],x0:164,x1:1128,y:533,fmt:ns,lab:'2014 plankton images',full:true});
    arrow(s(start),345,s(target),345,'yellow',6);
    circle(s(start),345,10,'teal');diamond(s(target),345,12,'yellow');
    t(s(start),262,ns(start),{size:49,c:'teal',anc:'middle',w:600});
    t(s(target),262,ns(target),{size:49,c:'yellow',anc:'middle',w:600});
    t(s(start),397,'Classifier',{size:25,c:'teal',anc:'middle'});
    t(s(target),397,'Hand labels',{size:25,c:'yellow',anc:'middle'});
    t((s(start)+s(target))/2,313,'+'+ns(target-start),{size:33,c:'yellow',anc:'middle',w:600});
  }
  function close(){
    canvas('An estimand, an audit frame, and a covariance budget');
    t(640,300,'Which labels would you buy?',{size:68,anc:'middle',w:600,c:'ink'});
    ln(382,373,898,373,'yellow',3);
  }
  function refs(){
    S.replaceChildren();
    const ref=document.createElement('section');ref.id='refs';
    const h=document.createElement('h2');h.textContent='References and credits';
    const box=document.createElement('div');ref.append(h,box);S.append(ref);
    TalkSources.render(box,TalkSources.collect(L),{columns:2});
  }
  let seekGesture=false;
  const mount=ProjectionControls.mount({count:L.length,goTo:i=>{const seeking=seekGesture;seekGesture=false;navigate(i,seeking);},replayAtEnd:true});
  const positionTrack=$('.projection-seek input');
  positionTrack.dataset.guilloche='off';
  positionTrack.addEventListener('input',()=>{seekGesture=true;},true);
  $('#frame').addEventListener('click',e=>{
    if(e.detail===2 && e.target.closest('#entry')) navigate(1,true);
  });
  const moneyControl=()=>control('money',{label:'Cost of classifier G',min:1,max:9,step:1,value:price,
    short:p=>p+' u',long:p=>p+' hypothetical cost units per proxy query',
    onInput:p=>{price=p;frontier(L[index].phase);}});
  const overlapControl=()=>control('overlap',{label:'Overlap coupling',min:0,max:10,step:1,value:10*overlap,
    short:p=>10*p+'%',long:p=>10*p+' percent of the way from least to greatest possible conditional overlap',
    onInput:p=>{overlap=p/10;frontier(L[index].phase);}});
  function navigate(i,seek=false,fromHash=false){    
    if(!Number.isFinite(i))return;
    i=Math.round(i);i=Math.max(0,Math.min(L.length-1,i));
    if(i===index && (S.children.length||!entry.hidden) && i!==0) return;
    const prev=index, slide=L[i];
    if(i===0){chartIndex=0;price=1;overlap=0;}
    index=i;sceneTick++;cancelAnimationFrame(anim);
    if(slide.scene!=='hero'){titleAnim.stop();entry.hidden=true;}
    if(slide.scene!=='balance')counterActive=false;
    switch(slide.scene){
      case 'hero':hero(slide.phase,fromHash?-1:prev,seek);break;
      case 'ledger':ledger(slide.phase);break;
      case 'matrix':matrix(slide.phase);break;
      case 'balance':balance(prev,seek,sceneTick);break;
      case 'pair':pair(slide.phase);break;
      case 'identity':identity(slide.phase);break;
      case 'spread':spread();break;
      case 'coverage':coverage(slide.phase);break;
      case 'exact':exact();break;
      case 'stratify':stratify(slide.phase);break;
      case 'years':years(slide.phase);break;
      case 'yearlaw':law(slide.phase);break;
      case 'caps':caps();break;
      case 'rev':overlapV(slide.phase);break;
      case 'opt':optimum(slide.phase);break;
      case 'front':
        if(slide.phase===1)overlap=0;
        if(slide.phase===2&&prev!==i)price=1;
        frontier(slide.phase);break;
      case 'paper':displayedPaper();break;
      case 'return':back();break;
      case 'close':close();break;
      case 'refs':refs();break;
    }
    const isN=slide.scene==='spread'||(slide.scene==='coverage'&&slide.phase===1);
    if(isN)chartControl();
    else if(slide.scene==='front'&&slide.phase===1)moneyControl();
    else if(slide.scene==='front'&&slide.phase===2)overlapControl();
    else control('');
    if(!seek&&i>2&&slide.scene!=='balance'&&L[prev]?.scene!==slide.scene&&!motion.matches&&root?.parentElement===S){
      root.style.animation='arrive 220ms ease-out both';
    }
    mount.update(i);
    S.dataset.index=i;
    $('#state-live').textContent=`Position ${i+1} of ${L.length}`;
    if(!fromHash && location.hash!=='#'+(i+1))history.replaceState(null,'','#'+(i+1));
    window.dispatchEvent(new CustomEvent('ppi-position',{detail:i}));
  }
  function fromHash(){const val=+(location.hash.slice(1)||'1');navigate(isNaN(val)?0:val-1,true,true);}
  window.addEventListener('hashchange',fromHash);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
    const editing=e.target.closest('input, button, a, select, textarea, [contenteditable]');
    const k=e.key;
    const arrowNavigation=editing?.classList.contains('projection-arrow')&&['ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(k);
    if(editing&&k!=='Escape'&&!arrowNavigation)return;
    if(k==='ArrowRight'||k==='PageDown'||k===' '||k==='Enter'){e.preventDefault();navigate(index===L.length-1?(k==='Enter'?0:index):index+1);}
    else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();navigate(index-1);}
    else if(k==='Home'||k==='r'||k==='R'){e.preventDefault();navigate(0,true);}
    else if(k==='End'){e.preventDefault();navigate(L.length-1,true);}
    else if(k==='Escape'){e.preventDefault();if(ctrl.contains(document.activeElement)){document.activeElement.blur();}}
  });
  window.addEventListener('resize',stagePlace);
  window.PPIDeck=Object.freeze({get index(){return index;},seek:i=>navigate(i,true)});
  stagePlace();fromHash();
})();
