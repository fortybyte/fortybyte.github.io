'use strict';
(() => {
  const D=DATA, scene=document.querySelector('#scene');
  const col={ink:'var(--ink)',m:'var(--muted)',r:'var(--rule)',t:'var(--blue)',p:'var(--pink)',y:'var(--yellow)',f:'var(--red)'};
  const n=(v,d=3)=>Number(v).toFixed(d);
  const f=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const text=(x,y,t,cls='',a='start')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${a}">${f(t)}</text>`;
  const line=(x,y,X,Y,c=col.r,w=1,d='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}" ${d?`stroke-dasharray="${d}"`:''}/>`;
  const rect=(x,y,w,h,c,r=0,ext='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${c}" ${ext}/>`;
  const circ=(x,y,r,c,ext='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${ext}/>`;
  const path=(d,c,w=2,fill='none')=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const SVG=(label,inner)=>`<svg viewBox="0 0 1000 562.5" aria-label="${f(label)}" role="img">${inner}</svg>`;
  const g=(s)=>`<g>${s}</g>`;
  const math=(...blocks)=>`<div class="plate"><div class="formula-splash">${blocks.map(s=>`<div class="ka" data-tex="${f(s)}"></div>`).join('')}</div></div>`;
  const say=(t)=>`<div class="plate"><h2>${t}</h2></div>`;
  const head=(t)=>text(78,96,t,'l');
  const A=D.cover, base=A.native,buddies=A.companions,V=D.victim;
  const vi=base.features.indexOf(858), ac=base.features.indexOf(A.channel);
  const codes=[0,.5,1,1.5,2,3,4,6];
  const M=['native','companions'];
  const B=['Native order','Companion order'];
  const Gutenberg=(i,t)=>[`Project Gutenberg: ${t}`,`https://www.gutenberg.org/ebooks/${i}`];
  const P=['EleutherAI Pythia-70M released checkpoint\nExact model revision, Apache 2.0',
   'https://huggingface.co/EleutherAI/pythia-70m/tree/a39f36b100fe8a5377810d56c3f4789b9c53ac42'];
  const PY=['Biderman et al., Pythia\nICML 2023, §2 and model suite','https://proceedings.mlr.press/v202/biderman23a.html'];
  const CU=['NVIDIA cuDNN NVFP4 QDQ\nStandard recipe and Four Over Six variants','https://docs.nvidia.com/cudnn/operations/BlockScaling/nvfp4_qdq#standard-nvfp4-use-4over6-false-e4m3-max-448'];
  const YAO=['Yao et al., OCGQuant\nEMNLP 2026, Fig. 1, §3.2 and Table 1','https://aclanthology.org/2026.emnlp-main.472.pdf#page=6'];
  const YAO3=['Yao et al., OCGQuant\nEMNLP 2026, §3.2','https://aclanthology.org/2026.emnlp-main.472.pdf#page=4'];
  const IC=['Egiazarian et al., Microscaling FP4\nICLR 2026, MR-GPTQ','https://proceedings.iclr.cc/paper_files/paper/2026/hash/b87bb4f6346d727b265088235e5bc389-Abstract-Conference.html'];
  const PE=['Sanjeet et al., PeRQ\nICML 2026, block rotations for INT4','https://proceedings.mlr.press/v306/sanjeet26a.html'];
  const TK=[Gutenberg(35,'The Time Machine'),Gutenberg(201,'Flatland')];
  const H=[Gutenberg(84,'Frankenstein'),Gutenberg(1342,'Pride and Prejudice')];
  const X=[Gutenberg(1661,'The Adventures of Sherlock Holmes'),Gutenberg(174,'The Picture of Dorian Gray')];

  const heatMarkup=()=>SVG('Real Pythia MLP input from a passage, with the same measured cell continuously enlarged',`<svg id="heat-port" x="450" y="94" width="508" height="350" viewBox="0 0 2048 112" preserveAspectRatio="none"><image href="media/activation-carpet.png" x="0" y="0" width="2048" height="112" preserveAspectRatio="none"/></svg><rect id="heat-edge" x="450" y="94" width="508" height="350" fill="none" stroke="var(--rule)"/><rect id="heat-selection" fill="none" stroke="var(--muted)" stroke-width="1.2"/><circle id="heat-mark" r="4" fill="none" stroke="var(--yellow)" stroke-width="2.5"/><g id="heat-labels" opacity="0">${text(94,102,'Post-GELU activations','l')}${text(94,132,'Rows: token positions','m')}${text(904,132,'Columns: MLP channels','m','end')}${line(511,386,511,398,col.y,1.5)}${text(511,423,'Channel 863','yellow n','middle')}${text(904,423,'Token 123','m n','end')}</g>`)+`<h1 class="title">Grouping<br>Activations<br>in NVFP4</h1>`;
  function drawHeat(t,show){
    const lerp=(a,b)=>a+(b-a)*t;
    const sx=lerp(450,90),sy=lerp(94,146),sw=lerp(508,820),sh=lerp(350,238);
    const vx=lerp(0,844),vy=lerp(0,92),vw=lerp(2048,38),vh=lerp(112,20);
    const port=scene.querySelector('#heat-port'), box=scene.querySelector('#heat-edge'), mark=scene.querySelector('#heat-mark');
    for(const p of [port,box]){p.setAttribute('x',sx);p.setAttribute('y',sy);p.setAttribute('width',sw);p.setAttribute('height',sh);}
    port.setAttribute('viewBox',`${vx} ${vy} ${vw} ${vh}`);
    const selector=scene.querySelector('#heat-selection'); selector.setAttribute('x',sx+(844-vx)*sw/vw);selector.setAttribute('y',sy+(92-vy)*sh/vh);selector.setAttribute('width',38*sw/vw);selector.setAttribute('height',20*sh/vh);selector.setAttribute('opacity',lerp(.8,.22));
    mark.setAttribute('cx',sx+(A.channel+.5-vx)*sw/vw);mark.setAttribute('cy',sy+(A.meta.row+.5-vy)*sh/vh);
    mark.setAttribute('r',lerp(4,10));mark.setAttribute('opacity',t===0?'0':Math.min(1,t*4)); 
    scene.querySelector('.title').style.opacity=show;
    scene.querySelector('#heat-labels').setAttribute('opacity',Math.max(0,(t-.84)/.16));
  }
  const heat=continuousEntry(drawHeat);
  const barsBlock=(label,group,mode=0)=>{
    const x0=117,dx=51,y=333,h=17.3;
    const mx=12.795963;
    let r=head(label);
    for(const v of [0,4,8,12])r+=line(99,y-v*h,913,y-v*h)+text(88,y-v*h+6,v,'m n s','end');
    const sel=group.features.indexOf(858), anchor=group.features.indexOf(A.channel);
    for(let i=0;i<16;i++){
      const val=group.inputs[i], x=x0+i*dx; const c=i===anchor?col.y:i===sel?col.p:col.t;
      r+=rect(x-11,Math.min(y,y-h*val),22,Math.max(2,Math.abs(val)*h),c,2);
      if(mode)r+=circ(x,y-h*group.decoded[i],5,'var(--bg)',`stroke="${c}" stroke-width="2.2" class="tab-point"`);
      if(i===0||i===5||i===10||i===15||i===sel)r+=text(x,365,'c'+group.features[i],'m n s','middle');
    }
    if(anchor>=0)r+=text(x0+anchor*dx-14,111,n(group.inputs[anchor]),'n yellow','end');
    if(sel>=0){const x=x0+sel*dx;r+=line(x,287,x,302,col.p,1)+text(x,278,n(group.inputs[sel]),'n pink','middle');}
    return SVG('Sixteen actual activation values, selected large channel and neighbor',r);
  };
  function rulerData({s,y=263,c=col.t,show=false,orig=base.inputs[vi],lo=0,hi=3.4,caption='Channel c858',marks=true,revealClass=''}) {
    const X=v=>140+(v-lo)/(hi-lo)*730;
    let r=text(139,y-93,caption,'l')+line(140,y,870,y,col.r,2);
    for(const k of codes){
      const v=s*k;
      if(v<lo||v>hi)continue;
      r+=line(X(v),y-15,X(v),y+14,c,2.2);
      if(marks)r+=text(X(v),y+42,n(v,3),'n m','middle');
    }
    let nearest=codes[0];
    for(const k of codes){if(Math.abs(s*k-orig)<Math.abs(s*nearest-orig) || (Math.abs(s*k-orig)===Math.abs(s*nearest-orig)&&codes.indexOf(k)%2===0))nearest=k;}
    const B=s*nearest;
    r+=line(X(orig),y-49,X(orig),y+14,col.p,3)+text(X(orig),y-58,n(orig),'n pink','middle');
    if(show){
      r+=circ(X(B),y,8,col.y,`${'class="tab-point" data-snap-distance="'+(X(orig)-X(B))+'"'} ${revealClass}`)+text((X(B)+X(orig))/2,y-28,'rounds here','yellow s','middle');
      const arrowback=B<orig?9:-9;
      r+=path(`M${X(orig)} ${y-19}L${X(B)} ${y-19}l${arrowback} -4m${-arrowback} 4l${arrowback} 4`,col.y,1.8);
    }
    return r;
  }
  function simpleRuler(show){
    return SVG('FP4 representable values after the measured shared block scale. Pink is the actual activation.',
      rulerData({s:base.scale,show})+
      text(139,389,'Block scale','m')+text(252,389,n(base.scale),'n')+
      (show?text(871,389,`Squared error ${n((base.inputs[vi]-base.decoded[vi])**2)}`,'n','end'):''));
  }
  function scaleSlider(){
    scene.innerHTML=SVG('Change only the anchor value and recompute the code for its actual neighbor','<g id="scale-figure"></g>');
    const node=scene.querySelector('#scale-figure');
    slider('scale',0,20,20,'Anchor strength',(m)=>{
      const s=D.scan[m];
      node.innerHTML=rulerData({s:s.scale,show:true,hi:3.4,marks:false})+
        line(141,331,871,331)+text(142,363,`c863 = ${n(s.vals[15])}`,'n yellow')+
        text(501,363,`Scale ${n(s.scale)}`,'n','middle')+
        text(870,363,`c858 → ${n(s.code[vi])}`,'n pink','end');
      return `${m*5}%`;
    });
  }
  function groupRow(group,y,desc,showVals=false){
    const ids=group.features||group.ids, vals=group.inputs||group.vals;
    let r=text(84,y-23,desc,'m');
    for(let i=0;i<ids.length;i++){
      const x=90+i*51.5, hi=ids[i]===A.channel, vic=ids[i]===858;
      const c=hi?col.y:vic?col.p:col.t;
      r+=`<g ${y===297?hi?'id="packing-anchor"':'class="packing-wait"':''}>`+rect(x,y,45,50,'none',3,`stroke="${c}" stroke-width="${hi||vic?2.5:1.2}"`)+text(x+22.5,y+30,ids[i],'n s '+(hi?'yellow':vic?'pink':''),'middle');
      if(showVals)r+=text(x+22.5,y+76,n(vals[i],1),'m n s','middle');
      r+='</g>';
    }return r;
  }
  function groupSwap(reveal=false){
    let r=head(reveal?'Same activation, different neighbors':'One group of 16 channels')+groupRow(base,150,'Native group',true);
    if(reveal)r+=groupRow(buddies,297,'Anchor and low-RMS companions',true);
    return SVG('The same channel is moved with a fixed set of companions',r);
  }
  function groupResolution(){
    let r=text(78,72,'The same c858 lands on a finer grid','l')+
    rulerData({s:base.scale,y:223,c:col.t,show:true,caption:'Native order',marks:false,hi:3.4})+
    rulerData({s:V.scale,y:394,c:col.p,show:true,caption:'Companion order',marks:false,hi:3.4})+
    text(894,237,n(base.decoded[vi]),'n teal','end')+text(894,408,n(V.code[V.index]),'n pink','end');
    // High precision labels omit non-neighbor outcomes; both rulers use same horizontal range.
    return SVG('Two representable grids with the exact scale used for c858 in each order',r);
  }
  function calibration(){
    const ids=base.features, vv=ids.map(i=>D.coverGroupRms[i]);
    const ymax=Math.max(...vv)*1.04;let r=head('Calibrate once, then freeze the groups');
    const x=122,y=359,dx=49,sy=185/ymax;
    r+=line(89,y,910,y)+text(90,147,'Calibration RMS','m');
    for(let i=0;i<ids.length;i++){
      const v=vv[i], colr=ids[i]===A.channel?col.y:col.t;
      r+=rect(x+i*dx,y-v*sy,22,v*sy,colr,2);
    }
    r+=text(880,396,'c863','yellow n','end')+text(90,435,'32 highest-RMS anchors receive 15 lowest-RMS available companions each.','m');
    return SVG('RMS over calibration tokens determines a single static ordering before held data',r);
  }
  function symDiagram(paired){
    const w=paired?'W columns':'Activation channels', src=[0,1,2,3,4,5,6,7],dst=[7,2,1,4,5,0,3,6];
    let r=head('Which object has to move with the channels?');
    for(let i=0;i<8;i++){const x=143+i*101,clr=i===2?col.y:col.t;r+=rect(x,173,65,51,'none',3,`stroke="${clr}" stroke-width="2"`)+text(x+32.5,204,`x${src[i]}`,'n '+(i===2?'yellow':''),'middle');}
    for(let i=0;i<8;i++){
     const x=143+i*101,k=dst[i],clr=k===2?col.y:col.p;
     r+=rect(x,302,65,51,'none',3,`stroke="${clr}" stroke-width="2"`)+text(x+32.5,333,paired?`w${k}`:`x${k}`,'n '+(k===2?'yellow':''),'middle');
     if(paired){const u=143+k*101+32.5,v=x+32.5;r+=path(`M${u},224 C${u},255 ${v},271 ${v},302`,clr,k===2?3:1);}
    }
    return SVG('A fixed coordinated permutation can move input channels and their corresponding weight columns',r+text(146,401,w,'m'));
  }
  function energyBars(scope,metric,records,labels=B,full=true){
    const upper=Math.max(...records)*1.12, x=245,y=240,h=[0,100], W=555;
    let r=head(metric)+text(79,129,scope,'m');
    for(const i of [0,1]){
      const v=records[i], xx=W*v/upper;
      r+=text(228,y+h[i]+2,labels[i],'m','end')+line(x,y+h[i],x+W,y+h[i]);
      if(full || i===0) {
       r+=rect(x,y+h[i]-19,xx,37,i===0?col.t:col.p,2)+text(Math.min(912,x+xx+14),y+h[i]+6,n(v),'n');
      }
    }
    r+=text(x,y+173,'0','m n','middle');
    return SVG(metric+' length is squared error on the same scale for both orders',r);
  }
  const ww=D.witness, tr=D.transfer, vs=D.variants;
  const wmetric=k=>M.map(m=>ww.modes[m][k]);
  const tmetric=k=>M.map(m=>tr.modes[m][k]);
  const pmetric=k=>M.map(m=>vs['448/'+m].primary[k]);
  const cm=(t,w,phase)=>{
     const xx=565, yy=311, lx=104;
     return SVG('A comparison of two squared errors for the same source at the same layer',head(t)+(w[0][0]===tmetric('input')[0]?text(79,129,`Doyle excerpt ${tr.passage}, token ${tr.position}`,'m n'):'')+
       line(lx,yy,911,yy)+text(lx,355,'Activation space','m')+text(xx,355,'After W','m')+
       (phase>=0?text(lx,267,`${n(w[0][0])} → ${n(w[0][1])}`,'xl n'):'')+
       (phase>0?text(xx,267,`${n(w[1][0])} → ${n(w[1][1])}`,'xl n'):''));
  }
  function arrow(x,y,X,Y,c,w=3){const h=Math.atan2(Y-y,X-x);return line(x,y,X,Y,c,w)+path(`M${X-15*Math.cos(h-.44)} ${Y-15*Math.sin(h-.44)}L${X} ${Y}L${X-15*Math.cos(h+.44)} ${Y-15*Math.sin(h+.44)}`,c,w);}
  function paircase(show){
    const p=ww.modes.companions.firstPair;
    const [ex,ey]=p.error;
    const [nx,ny]=p.W_col_normSq;
    const x=ex*Math.sqrt(nx),y=ey*Math.sqrt(ny),d=p.W_col_inner*ex*ey;
    const cs=d/x, sn=Math.sqrt(Math.max(0,y*y-cs*cs));
    const X=230,Y=344,S=1400;
    let g=head('Does this pair amplify or cancel?')+
     text(82,137,`c${p.channels[0]} and c${p.channels[1]} both rounded to zero`,'m n')+
     arrow(X,Y,X+x*S,Y,col.t,4)+arrow(X,Y,X+cs*S,Y-sn*S,col.p,4)+text(X+x*S-2,Y+31,'First error','teal','end')+
     text(X+cs*S-12,Y-sn*S+25,'Second error','pink','end')+
     text(865,209,`w₁ ⋅ w₂ = ${n(p.W_col_inner)}`,'n','end')+
     text(865,251,`e₁ = +${n(ex)}    e₂ = +${n(ey)}`,'n','end');
    if(show)g+=line(X+x*S,Y,X+(x+cs)*S,Y-sn*S,col.p,2,'6 8')+
     line(X+cs*S,Y-sn*S,X+(x+cs)*S,Y-sn*S,col.t,2,'6 8')+
     `<g id='pair-result' data-dx='${(x+cs)*S}' data-dy='${-sn*S}'>${arrow(X,Y,X+(x+cs)*S,Y-sn*S,col.y,4)}</g>`+
     text(865,385,`Cross contribution +${n(p.cross,4)}`,'n yellow','end');
    return SVG('Two actual weight-column errors drawn in their spanned plane, preserving norms and inner product',g);
  }
  function stack(title,a,b,phase=1,leg=['Diagonal','Cross terms']){
    const a0=Array.isArray(a)?a:[a,0],b0=Array.isArray(b)?b:[b,0];
    const v=[a0,b0], ymax=Math.max(...v.map(q=>q[0]+Math.max(0,q[1])))*1.14;
    const x=260, y=221, W=510;
    let r=head(title)+rect(267,138,18,18,col.t,2)+text(296,155,leg[0],'m')+(phase?rect(495,138,18,18,col.p,2)+text(524,155,leg[1],'m'):'');
    for(let i=0;i<2;i++){const [m,s]=v[i], yy=y+i*112;
      r+=text(244,yy+9,B[i],'m','end')+line(x,yy,x+W,yy)+rect(x,yy-20,W*m/ymax,40,col.t,2)+text(x+W*m/ymax-6,yy-29,n(m),'teal n','end');
      if(phase)r+=rect(x+W*m/ymax,yy-20,W*s/ymax,40,col.p,2)+text(x+W*(m+s)/ymax+12,yy+7,n(s),'pink n');
    }
    return SVG('Two energy decompositions with both components on the same scale',r);
  }
  function cloud(held,what){
    const pts=held==='primary'?D.primaryScores:D.comparisonScores;
    const x0=208,x1=895,y0=134,y1=416;
    const mx=Math.max(1.52,...pts.flat());
    const mn=Math.min(.48,...pts.flat());
    const a=v=>x0+(v-mn)/(mx-mn)*(x1-x0), b=v=>y1-(v-mn)/(mx-mn)*(y1-y0);
    let R=head(what)+text(x0,456,'Companion ÷ native activation SSE','m')+text(x0,124,'Companion ÷ native output SSE','m');
    const V=[.5,1,1.5].filter(v=>v>=mn&&v<=mx);
    for(const v of V)R+=line(a(v),y0,a(v),y1,v===1?col.ink:col.r,v===1?1.5:1,v===1?'4 5':'')+
        line(x0,b(v),x1,b(v),v===1?col.ink:col.r,v===1?1.5:1,v===1?'4 5':'')+
        text(a(v),y1+22,n(v,1),'m n s','middle')+text(x0-14,b(v)+5,n(v,1),'m n s','end');
    R+=`<g opacity=".48">${pts.map(([x,y])=>circ(a(x),b(y),2.7,x<1&&y>1?col.p:col.t,`class="tab-point"`)).join('')}</g>`;
    return SVG('Paired ratios for all 1792 held tokens. Dashed thresholds are one. Upper left is improved input but worse output.',R);
  }
  function checkTable(mode='books'){
    let r='', headers=[];
    const ix=[186,572,845];
    if(mode==='books'){
      r=head('The reversal is present in all four held books');
      headers=['Held book','Activation SSE ratio','Output SSE ratio'];
      const names=['Frankenstein','Pride and Prejudice','Sherlock Holmes','Dorian Gray'];
      D.books.slice(2).forEach((q,i)=> {const y=216+i*58;r+=line(ix[0],y+16,885,y+16)+text(ix[0],y,names[i])+text(ix[1],y,n(q.ratios[0]),'n teal','middle')+text(ix[2],y,n(q.ratios[1]),'n pink','end');}); 
    } else if(mode==='layers'){
      r=head('The direction changes with the layer');headers=['MLP','Activation SSE ratio','Output SSE ratio'];
      for(const q of D.all){const y=196+(q.layer-1)*42;r+=text(ix[0],y,`Layer ${q.layer}`,q.layer===5?'yellow':'')+text(ix[1],y,n(q.ratios[0]),'n teal','middle')+text(ix[2],y,n(q.ratios[1]),'n pink','end');}
    } else if(mode==='paper'){
      r=head('OCGQuant reported lower WikiText-2 perplexity');headers=['EMNLP 2026','Llama 3.1 8B','Qwen 3 1.7B'];
      [['FP16',6.24,16.67],['NVFP4 RTN',6.95,19.25],['NVFP4 OCGQuant',6.75,16.71]].forEach((q,i)=>{const y=224+i*62;r+=text(ix[0],y,q[0],i===2?'yellow':'')+text(ix[1],y,n(q[1],2),'n','middle')+text(ix[2],y,n(q[2],2),'n','end');});
      r+=text(ix[0],429,'Their models, weight and activation recipe, and task.','m');
    } else {
      r=head('Same held inputs, different fixed groupings');headers=['CPU recipe, L5','Activation SSE','Output SSE'];
      const keys=['448/native','448/companions','448/random','256/native','256/companions'];
      for(let i=0;i<keys.length;i++){const y=201+i*50,q=vs[keys[i]].primary; 
       r+=text(ix[0],y,['448 native','448 companions','448 random','256 native','256 companions'][i])+text(ix[1],y,n(q.inputSSE),'n teal','middle')+text(ix[2],y,n(q.outputSSE),'n pink','end');
      }
    }
    r+=text(ix[0],151,headers[0],'m')+text(ix[1],151,headers[1],'m','middle')+text(ix[2],151,headers[2],'m','end')+line(ix[0],163,885,163);
    return SVG(headers.join('. '),r);
  }
  function slider(id,min,max,value,label,cb){
     const wrap=document.createElement('div');wrap.className='science-control';const inp=document.createElement('input');inp.type='range';
     inp.min=String(min);inp.max=String(max);inp.step='1';inp.value=String(value);inp.id=id;inp.setAttribute('aria-label',label);
     let out=document.createElement('output');out.htmlFor=id;wrap.append(inp,out);scene.append(wrap);
     const update=()=>{const s=cb(inp.valueAsNumber);out.value=s;inp.setAttribute('aria-valuetext',s);};
     inp.addEventListener('input',update);update();
  }
  function centerSlider(){
    scene.innerHTML=SVG('Remove a fraction of the empirical mean residual, a held-data diagnostic and not a deployed correction','<g id="center-figure"></g>');
    const t=scene.querySelector('#center-figure');
    const audit=M.map(m=>D.audit['448/'+m]);
    slider('bias-shift',0,20,0,'Fraction of empirical mean error removed',(k)=>{
      const a=k/20,G=510, x=259;
      let r=head('What if the average error were gone?')+text(79,129,'Held-data diagnostic','m');
      for(let i=0;i<2;i++){const yy=226+102*i,v=audit[i], b=(1-a)**2*v.mean; r+=text(241,yy+7,B[i],'m','end')+
       rect(x,yy-17,G*v.centered/1.85,34,col.t,2)+rect(x+G*v.centered/1.85,yy-17,G*b/1.85,34,col.p,2)+
       text(x+G*(v.centered+b)/1.85+12,yy+6,n(v.centered+b),'n');
      }
      r+=rect(260,151,14,14,col.t,2)+text(285,164,'Centered variation','m')+rect(520,151,14,14,col.p,2)+text(545,164,'Remaining mean bias','m');
      t.innerHTML=r;return `${k*5}%`;
    });
  }
  function correction(reveal){
    const base=pmetric('outputSSE');
    if(!D.bias)return cm('A constant correction, learned on other books',[base,base],reveal?1:0);
    const a=[D.bias.native.pairs.primary.fixedOffset,D.bias.companion.pairs.primary.fixedOffset];
    const b=[D.bias.native.pairs.comparison.fixedOffset,D.bias.companion.pairs.comparison.fixedOffset];
    if(!reveal)return SVG('Test design for two learned constant corrections',
      head('Can calibration remove the bias on other books?')+
      rect(110,174,295,170,'none',4,`stroke="${col.t}" stroke-width="2"`)+ 
      rect(595,174,295,170,'none',4,`stroke="${col.p}" stroke-width="2"`)+
      text(257,237,'Two calibration books','m','middle')+text(257,282,'Learn one offset per order','s','middle')+arrow(427,256,572,256,col.y)+
      text(742,237,'Four different test books','m','middle')+text(742,282,'Apply unchanged offsets','s','middle'));
    return cm('Output SSE after fixed calibration correction',[a,b],1).replace('Activation space','Primary test').replace('After W','Second test');
  }
  const slides=[
    {name:'Grouping Activations in NVFP4',sources:[P,PY,...TK],render:heatMarkup},
    {name:'Measured cell',sources:[P,...TK],render:heatMarkup},
    {name:'A native block',sources:[P,CU],render:()=>barsBlock('Sixteen channels share one scale',base)},
    {name:'E2M1 lattice',sources:[CU],render:()=>math(String.raw`|q|\in\{0,\tfrac12,1,\tfrac32,2,3,4,6\}`,String.raw`\widehat x_i = s\,q_i`)},
    {name:'Shared scale is quantized',sources:[CU],render:()=>math(String.raw`s_{\rm ideal}=m/6`,String.raw`s=\frac{A}{448\cdot6}\,\operatorname{RN}_{\mathrm{E4M3}}\!\left(\frac{448m}{A}\right)`)+`<div class="scale-defs"><span><em>m</em>: block maximum</span><span><em>A</em>: calibration maximum</span></div>`},
    {name:'Which code wins?',sources:[CU],render:()=>simpleRuler(false)},
    {name:'Rounding reveal',sources:[CU],render:()=>simpleRuler(true)},
    {name:'Anchor intervention',sources:[CU],go:scaleSlider},
    {name:'Original group',sources:[P,YAO3],render:()=>groupSwap(false)},
    {name:'Companion group',sources:[P,YAO3],render:()=>groupSwap(true)},
    {name:'Finer grid',sources:[CU,YAO3],render:groupResolution},
    {name:'Freeze calibration',sources:[...TK,YAO3],render:calibration},
    {name:'Pair the permutation',sources:[YAO3,PE],render:()=>symDiagram(false)},
    {name:'Move the columns',sources:[YAO3,PE],render:()=>symDiagram(true)},
    {name:'Full-precision invariant',sources:[YAO3,PE],render:()=>math(String.raw`y=Wx+b`,String.raw`(WP^\mathsf{T})(Px)+b=Wx+b`)},
    {name:'Held activation score',sources:[P,...H],render:()=>energyBars('One held token','Activation squared error',wmetric('input'))},
    {name:'Which metric is guaranteed?',sources:[P,...H],render:()=>cm('Does lower activation error guarantee lower output error?',[wmetric('input'),wmetric('output')],0)},
    {name:'Held output score',sources:[P,...H],render:()=>energyBars('The same held token','Output squared error',wmetric('output'))},
    {name:'The error is multiplied',sources:[P],render:()=>math(String.raw`e=\widehat{x}-x`,String.raw`\underbrace{\|We\|^2}_{\text{output error}}=e^\mathsf{T}(W^\mathsf{T}W)e`)},
    {name:'Diagonal terms',sources:[P],render:()=>stack('Weight columns have different lengths',M.map(m=>[ww.modes[m].diagonal,ww.modes[m].cross])[0],M.map(m=>[ww.modes[m].diagonal,ww.modes[m].cross])[1],0)},
    {name:'Pair prediction',sources:[P,...H],render:()=>paircase(false)},
    {name:'Pair reveal',sources:[P,...H],render:()=>paircase(true)},
    {name:'All cross terms',sources:[P],render:()=>stack('The complete output score includes every pair',M.map(m=>[ww.modes[m].diagonal,ww.modes[m].cross])[0],M.map(m=>[ww.modes[m].diagonal,ww.modes[m].cross])[1])},
    {name:'Define the generalization test',sources:[P,...H,...X],render:()=>say('Could the reversal be <strong>one unusual token</strong>?')},
    {name:'Held distribution',sources:[P,...H],render:()=>cloud('primary','1,200 of 1,792 held tokens reverse the ranking')},
    {name:'Held books',sources:[P,...H,...X],render:()=>checkTable('books')},
    {name:'Mean and centered error',sources:[P,...H],render:()=>math(String.raw`\varepsilon=We,\quad \mu=\operatorname{avg}(\varepsilon)`,String.raw`\operatorname{avg}\|\varepsilon\|^2=\|\mu\|^2+\operatorname{avg}\|\varepsilon-\mu\|^2`)},
    {name:'A persistent direction',sources:[P,...H],render:()=>stack('The centered term shrinks, but the mean grows',[D.audit['448/native'].centered,D.audit['448/native'].mean],[D.audit['448/companions'].centered,D.audit['448/companions'].mean],1,['Centered variation','Squared mean bias'])},
    {name:'Centering diagnostic',sources:[P,...H],go:centerSlider},
    {name:'Calibrate a correction',sources:[P,...TK,...H,...X],render:()=>correction(false)},
    {name:'Correction transfer',sources:[P,...TK,...H,...X],render:()=>correction(true)},
    {name:'Format and selection controls',sources:[P,CU],render:()=>checkTable('sensitivity')},
    {name:'Layer scope',sources:[P,...H],render:()=>checkTable('layers')},
    {name:'Conference comparison',sources:[YAO,IC,PE],render:()=>checkTable('paper')},
    {name:'New token, same criterion',sources:[P,...X],render:()=>cm('What can you infer from this new token?',[tmetric('input'),tmetric('output')],0)},
    {name:'Opposite witness',sources:[P,...X],render:()=>cm('The worse activation score can give the better output',[tmetric('input'),tmetric('output')],1)},
    {name:'Close',sources:[P,YAO],render:()=>say('Measure the error <strong>after the operation</strong> you need to preserve.')},
    {name:'References and credits',sources:[],render:()=>`<div class="refs"><h2>References and credits</h2><div id="bibliography"></div><p class="credits">Activation carpet and diagrams rendered from the named released checkpoint and public-domain U.S. editions. No visual generated by an image model.</p></div>`},
  ];
slides.splice(17,0,...["Equal units before the next operation", "The next layer can reverse the ranking"].map((name,i)=>({name,sources:[P,CU,IC],render:()=>RevisionBridge.full('fp4',i)})));
  const nav=ProjectionControls.mount({count:slides.length,goTo:i=>goto(i,!!document.activeElement?.matches('.projection-seek input')),replayAtEnd:true});
  document.querySelector('.projection-seek input').setAttribute('data-guilloche','off');
  let index=-1, paused=false, change=0;
  function goto(target,seek=false){
    target=Math.max(0,Math.min(slides.length-1,Math.round(target)));
    const old=index;
    if(old===target)return;
    for(const a of scene.getAnimations())a.cancel();
    index=target;
    nav.update(index);
    const s=slides[index], epoch=++change;
    if(index<2){
      if(old>=2||old<0||seek||index===old){
        heat.stop();scene.innerHTML=heatMarkup();heat.seek(index);
      }else if(paused){heat.stop();}
      else {heat.to(index,1390);}
    }else{
      heat.stop();
      if(s.go)s.go();
      else{
        scene.innerHTML=s.render();
        if(old>=2 && !seek&&!matchMedia('(prefers-reduced-motion: reduce)').matches)scene.animate([{opacity:.32, transform:'translate3d(0,4px,0)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
      }
      for(const e of scene.querySelectorAll('[data-tex]'))katex.render(e.dataset.tex,e,{displayMode:true,throwOnError:true});
      if(index===slides.length-1)TalkSources.render(document.querySelector('#bibliography'),TalkSources.collect(slides),{columns:2});
      if(!seek && !matchMedia('(prefers-reduced-motion: reduce)').matches){
        if(old===5 && index===6){
          const p=scene.querySelector('circle.tab-point'); if(p)p.animate([{opacity:1, transform:`translateX(${p.dataset.snapDistance}px)`},{opacity:1, transform:'none'}],{duration:520,fill:'both',easing:'cubic-bezier(.14,.55,.2,1)'});
        }
        if(old===8 && index===9){
          scene.querySelector('#packing-anchor')?.animate([{transform:'translate(772.5px,-147px)'},{transform:'translate(370px,-125px)',offset:.41},{transform:'translate(0,0)'}],{duration:920,fill:'both',easing:'ease-in-out'});
          scene.querySelectorAll('.packing-wait').forEach(e=>e.animate([{opacity:0},{opacity:1}],{delay:530,duration:390,fill:'both',easing:'ease-out'}));
        }
        if(old===22 && index===23){
          const e=scene.querySelector('#pair-result');
          if(e){const l=e.querySelector('line'),h=e.querySelector('path'),dist=Math.hypot(+e.dataset.dx,+e.dataset.dy);
            l.style.strokeDasharray=String(dist);
            l.animate([{strokeDashoffset:dist},{strokeDashoffset:0}],{duration:650,fill:'both',easing:'ease-out'});
            h.animate([{opacity:0},{opacity:1}],{delay:490,duration:160,fill:'both'});
          }
        }
      }
    }
    window.dispatchEvent(new CustomEvent('talk:slide',{detail:{index,epoch}}));
  }
  document.addEventListener('keydown',e=>{
    if(e.target instanceof HTMLInputElement || ((e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)&&[' ','Enter'].includes(e.key)))return;
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();goto(index+1);}
    if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();goto(index-1);}
    if(e.key==='Home'||e.key==='End'){e.preventDefault();goto(e.key==='Home'?0:slides.length-1,true);}
    if(e.key.toLowerCase()==='p' && index<2){paused=!paused;if(paused)heat.stop();else heat.to(index,1390);}
  });
  window.talk={get index(){return index},get count(){return slides.length},get entry(){return heat.value},get all(){return slides},go:goto};
  goto(0);
})();
