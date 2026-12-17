(() => {
  'use strict';
  const D = window.DENSE_DATA;
  const root = document.querySelector('#screen');
  const photos = document.querySelector('#photos');
  const reg = document.querySelector('#registration');
  const panel = document.querySelector('#argument');
  const ref = document.querySelector('#photo-ref');
  const trg = document.querySelector('#photo-target');
  const truthColor = '#86d8ca', rawColor = '#ff876f', pinkColor = '#e7a6ba', yellow = '#ffd54a';
  const onnx = 'https://huggingface.co/onnx-community/dinov3-vits16-pretrain-lvd1689m-ONNX/tree/48988dfe73065df8d6f5ccc0edc7c8bcf307de41/onnx';
  const paper = 'https://openaccess.thecvf.com/content/CVPR2026/papers/Cuttano_INSID3_Training-Free_In-Context_Segmentation_with_DINOv3_CVPR_2026_paper.pdf';
  const photoDocs = 'https://scikit-image.org/docs/0.25.x/api/skimage.data.html';
  const S = {
    brick: ['Brick wall, CC0Textures via scikit-image\nCC0; cropped and rewindowed', photoDocs+'#skimage.data.brick'],
    data: ['Photographs and reuse terms\nNine originals; individual credits', 'photo-credits.html'],
    model: ['Siméoni et al., DINOv3\nDense tokens; Gram anchoring (§4)', 'https://arxiv.org/html/2508.10104v1'],
    weights: ['ONNX Community, DINOv3 ViT-S/16\nPublic FP32 conversion, revision 48988df', onnx],
    license: ['Meta, DINOv3 license', 'https://github.com/facebookresearch/dinov3/blob/main/LICENSE.md'],
    proj: ['Cuttano et al., INSID3, CVPR 2026\n§3.1, Eqs. (3)–(4): noise SVD and projection', paper+'#page=4'],
    eval: ['Cuttano et al., INSID3\n§4.2, Table 2: SPair-71k, not this crop experiment', paper+'#page=7'],
    lowe: ['D. G. Lowe, IJCV 2004\n§7.1, separation from the next nearest descriptor','https://www.cs.ubc.ca/~lowe/papers/ijcv04.pdf#page=23'],
    sup: ['Cuttano et al., CVPR 2026 supplement\n§B.2, positional debiasing and semantic correspondence','https://openaccess.thecvf.com/content/CVPR2026/supplemental/Cuttano_INSID3_Training-Free_In-Context_CVPR_2026_supplemental.pdf#page=3'],
    rocket: ['SpaceX, DSCOVR launch photograph\nPublic domain; cropped and tone transformed', photoDocs+'#skimage.data.rocket'],
  };
  const beats = [
    ['Dense Feature Matching', 'cover', [S.brick]],
    ['Two windows', 'pair', [S.brick]],
    ['The marked tile', 'query', []],
    ['The old address wins', 'raw', [S.model,S.weights,S.license]],
    ['One wall', 'register-base', []],
    ['A sixty-four pixel crop shift', 'register-move', []],
    ['The pixels moved', 'raw-labeled', []],
    ['A feature at every patch', 'patch', [S.model]],
    ['A resemblance score', 'dot', [S.model]],
    ['A high score is not a geometric match', 'first-rank', [S.model,S.brick]],
    ['Two independent noise fields', 'noise', [S.proj]],
    ['Same address without a common image', 'noise-raw', []],
    ['A third noise input', 'basis', [S.proj]],
    ['Subtract the component', 'residual', [S.proj]],
    ['Check by multiplying back', 'algebra', []],
    ['Return to the wall', 'rescue-wall', []],
    ['Choose the rank', 'calibrate', [S.proj,S.sup]],
    ['Remove too much', 'overremove', [S.proj]],
    ['Lock the rank before testing', 'freeze', [S.data]],
    ['Five untouched photographs', 'test-raw', []],
    ['The same test after projection', 'test-both', []],
    ['An equally large random subtraction', 'test-random', []],
    ['What each photograph contributed', 'per-image', []],
    ['What changed patch by patch', 'paired', []],
    ['When the old address beat the truth', 'address', []],
    ['What the noise still remembers', 'noise-after', []],
    ['A camera that did not move', 'aligned', []],
    ['One last crop', 'last-hold', [S.rocket]],
    ['Two rankings, no calibration guarantee', 'margin-hold', [S.lowe,S.model]],
    ['One patch off', 'last-answer', []],
    ['Check the lead, not just the peak', 'margin-reveal', [S.lowe]],
    ['Position can help or hurt', 'end', [S.eval]],
    ['References and credits', 'references', []],
  ].map(([name,mode,sources])=>({name,mode,sources}));
  const shots = {
    cover:[D.opening,'cover',null], pair:[D.opening,'plain',null], query:[D.opening,'query',null],
    raw:[D.opening,'raw','0'], 'raw-labeled':[D.opening,'labeled','0'],
    'rescue-wall':[D.opening,'labeled','8'], overremove:[D.opening,'labeled','256'],
    'last-hold':[D.loser,'last-hold',null], 'last-answer':[D.loser,'last-answer','8'], end:[D.loser,'last-exit','8'],
  };
  const math = {
    cosine:'s(q,t)=\\dfrac{q^\\top t}{\\lVert q\\rVert\\,\\lVert t\\rVert}',
    residual:'\\widetilde f=f-\\underbrace{B_k(B_k^\\top f)}_{\\text{component removed}}',
    check:'B_k^\\top \\widetilde f=B_k^\\top f-I_k B_k^\\top f=0',
    basis:'B_k^\\top B_k=I_k',
  };
  let current = -1, mode = '', currentPhoto = '', playing = false;
  const images = new Set();
  for (const m of [D.opening,D.rescue,D.loser]) {
    for (const f of [m.image+'-ref.png',m.image+'-t'+m.trial+'.png']) images.add('media/'+f);
  }
  for (const n of [...D.partition.cal,...D.partition.test]) images.add('media/'+n+'-thumb.png');
  for (const n of ['noise-a','noise-b','noise-basis',D.opening.image+'-base']) images.add('media/'+n+'.png');
  const preload = Array.from(images, src => { const img=new Image(); img.src=src; return img; });

  const escape = s => String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  const src = file => 'media/'+file+'.png';
  const coords = q => [(q%20)*16,Math.floor(q/20)*16];
  const locale = x => Number(x).toLocaleString('en-US');
  const pct = (a,b,d=1) => (100*a/b).toFixed(d)+'%';
  const ff = (x, d=4) => x.toFixed(d);
  const section = (title,inner) => '<div class="panel"><h2 class="section-h">'+title+'</h2>'+inner+'</div>';
  const mathTag = name => '<span data-math="'+name+'"></span>';
  function grid(v=320) {
    const b = [];
    for(let i=16;i<v;i+=16) b.push('M'+i+' 0v'+v+'M0 '+i+'h'+v);
    return '<path class="gridline" d="'+b.join(' ')+'" fill="none"/>';
  }
  function box(q,color,opts={}) {
    const [x,y]=coords(q);
    const {dash=false,open=false,tag='',radius=1} = opts;
    const w = opts.w ?? 16;
    const off = (w-16)/2;
    const d = dash ? ' stroke-dasharray="2 1.4"' : '';
    const centerX = x+8, centerY = y+8;
    const tagX=centerX+(opts.side==='left'?-17:opts.side==='right'?17:0), tagY=centerY+(opts.side?0:-16);
    const glow = '<rect x="'+(x-off)+'" y="'+(y-off)+'" width="'+w+'" height="'+w+'" rx="'+radius+'" fill="none" stroke="#080909" stroke-width="4"/>';
    const edge = '<rect x="'+(x-off)+'" y="'+(y-off)+'" width="'+w+'" height="'+w+'" rx="'+radius+'" fill="'+(open?'none':color)+'" fill-opacity="'+(open?0:.11)+'" stroke="'+color+'" stroke-width="2.15"'+d+'/>';
    return glow+edge+(tag?'<circle cx="'+tagX+'" cy="'+tagY+'" r="6.5" fill="'+color+'"/><text x="'+tagX+'" y="'+(tagY+2.4)+'" text-anchor="middle" font-size="7" fill="#131614" font-weight="600">'+tag+'</text>':'');
  }
  function lineBetween(from,to,color,dash=false) {
    const [x1,y1]=coords(from);
    const [x2,y2]=coords(to);
    return '<path d="M'+(x1+8)+' '+(y1+8)+'L'+(x2+8)+' '+(y2+8)+'" stroke="#101413" stroke-width="4" fill="none"/>'+
      '<path d="M'+(x1+8)+' '+(y1+8)+'L'+(x2+8)+' '+(y2+8)+'" stroke="'+color+'" stroke-width="1.5"'+(dash?' stroke-dasharray="3 3"':'')+' fill="none"/>';
  }
  function scoreField(scores) {
    const low=.88, high=1;
    return scores.map((z,i)=>{
      const a=Math.max(0,Math.min(1,(z-low)/(high-low)));
      if(!a) return '';
      const [x,y]=coords(i);
      return '<rect x="'+x+'" y="'+y+'" width="16" height="16" fill="#91ebd0" fill-opacity="'+(.81*Math.pow(a,1.45)).toFixed(3)+'"/>';
    }).join('');
  }
  function photoHeads(a,b) {
    return '<div class="photo-top left">'+a+'</div><div class="photo-top right">'+b+'</div>';
  }
  function photoFoot(left,right='') {
    return '<div class="photo-bottom"><span>'+left+'</span>'+right+'</div>';
  }
  function smallScores(m,v,extra=false) {
    const s=m.scores[v];
    return '<div class="pair-score"><span class="swatch same">Old address <span class="quant">'+ff(s.old)+'</span></span>'+
      '<span class="swatch valid">True tile <span class="quant">'+ff(s.right)+'</span></span>'+
      (extra?'<span class="swatch other">Winner <span class="quant">'+ff(s.peak)+'</span></span>':'')+'</div>';
  }
  function showPhotos(m,state,key) {
    photos.dataset.layout = state==='cover'?'cover':state==='last-exit'?'final':'pair';
    const refLayer=document.querySelector('#ref-marks'), targetLayer=document.querySelector('#target-marks');
    if (currentPhoto!==m.image) {
      currentPhoto=m.image;
      ref.src=src(m.image+'-ref');
      trg.src=src(m.image+'-t'+m.trial);
    }
    ref.alt='Source crop of the '+({brick:'brick wall',rocket:'launch photograph',gravel:'gravel surface'}[m.image]||m.image);
    trg.alt='Second crop of the same photograph';
    let left='',right='',caption='',heat=false;
    if(state==='plain') {
      left=box(m.query,yellow);
    } else if(state==='query') {
      left=box(m.query,yellow);
      caption=photoHeads('Match this tile','')+photoFoot('The camera window moved.');
    } else if(state==='raw') {
      left=grid()+box(m.query,yellow);
      right=scoreField(m.maps[key])+box(m.scores[key].best,rawColor,{dash:true});
      heat=true;
      caption=photoHeads('Query tile','Highest score')+photoFoot('','<div class="heat-key"><span>Cosine .88</span><i></i><span>1.00</span></div>');
    } else if(state==='labeled') {
      left=grid()+box(m.query,yellow);
      const score=m.scores[key], other=score.best!==m.truth && score.best!==m.query;
      right=grid()+lineBetween(m.query,m.truth,truthColor,true)
        +box(m.query,rawColor,{dash:true})+box(m.truth,truthColor)+(other?box(score.best,pinkColor,{w:20,tag:'W'}):'');
      const h=key==='0'?'Original features':key==='8'?'Remove 8 directions':'Remove 256 directions';
      caption=photoHeads('Query tile',h)+photoFoot('Cosine',smallScores(m,key,other));
      if(score.best===m.query) right+=box(m.query,rawColor,{w:22,dash:true,open:true});
      if(score.best===m.truth) right+=box(m.truth,truthColor,{w:22,open:true});
    } else if(state==='last-hold') {
      left=box(m.query,yellow);
      caption=photoHeads('Query tile','Locate the same pixels')+photoFoot('The target camera window moved up 4 patches.');
    } else if(state==='last-answer') {
      left=box(m.query,yellow);
      right=grid()+lineBetween(m.truth,m.scores[key].best,pinkColor,true)
        +box(m.truth,truthColor,{tag:'T',side:'right'})+box(m.scores[key].best,pinkColor,{tag:'W',side:'left'});
      const s=m.scores[key];
      caption=photoHeads('Query tile','After removing 8 directions')+
        photoFoot('Original features found T.','<div class="pair-score"><span class="swatch valid">True tile <span class="quant">'+ff(s.right,5)+
        '</span></span><span class="swatch other">Winner <span class="quant">'+ff(s.peak,5)+'</span></span></div>');
    } else if(state==='last-exit') {
      const s=m.scores[key];
      right=lineBetween(m.truth,s.best,pinkColor,true)+box(m.truth,truthColor,{tag:'T',side:'right'})+box(s.best,pinkColor,{tag:'W',side:'left'});
      caption='<div class="final-readout"><p class="swatch valid">True tile</p><p class="figure-number">'+ff(s.right,5)+'</p>'+
        '<p class="swatch other">Neighbor</p><p class="figure-number">'+ff(s.peak,5)+'</p></div>';
    }
    photos.dataset.heat=heat?'on':'off';
    refLayer.innerHTML=left; targetLayer.innerHTML=right; document.querySelector('#photo-key').innerHTML=caption;
  }
  function register(moving,animate) {
    const m=D.opening, [px,py]=coords(m.query);
    const vx=64+px, vy=64+py;
    const marks=document.querySelector('#register-marks');
    if(!marks.hasChildNodes()) marks.innerHTML=
      '<rect x="64" y="64" width="320" height="320" fill="none" stroke="'+truthColor+'" stroke-width="3" stroke-dasharray="7 5"/>'+
      '<rect id="moving-crop" class="crop-box" x="64" y="64" width="320" height="320" fill="none" stroke="'+pinkColor+'" stroke-width="3"/>'+
      '<rect x="'+vx+'" y="'+vy+'" width="16" height="16" rx="1" fill="none" stroke="#0c100e" stroke-width="5"/>'+
      '<rect x="'+vx+'" y="'+vy+'" width="16" height="16" rx="1" fill="'+yellow+'" fill-opacity=".16" stroke="'+yellow+'" stroke-width="2.2"/>';
    if(!animate) reg.getAnimations({subtree:true}).forEach(a=>a.cancel());
    document.querySelector('#moving-crop').style.setProperty('--dy',(moving?-64:0)+'px');
    document.querySelector('#register-copy').innerHTML=moving?
      '<p>The window moves <em>64 pixels up</em>.</p><p>The tile lands 4 rows down in the new window.</p>':'<p>One wall.</p><p>Move the frame; keep the marked pixels fixed.</p>';
  }
  function ink(v){return 'background:'+(v>=0?truthColor:pinkColor)+';opacity:'+(0.14+0.84*Math.min(Math.abs(v)/3,1)).toFixed(2);}
  function patch() {
    const m=D.opening;
    return section('A vector at every patch','<div class="tech-grid" id="patch-evidence"><img src="'+src(m.image+'-ref')+
      '" alt="Brick crop overlaid with its 20 by 20 patch grid"><svg viewBox="0 0 320 320" aria-hidden="true">'+grid()+box(m.query,yellow)+'</svg></div>'+
      '<div class="tech-vector"><p>384 features</p><div class="ref-tiles" aria-hidden="true">'+D.opening_vector.map(v=>'<span style="'+ink(v)+'"></span>').join('')+
      '</div><small>One vector per tile</small></div><p class="subline">20 × 20 tiles, 16 × 16 pixels each</p>');
  }
  function dot() {
    const q='M99 322L294 142', v='M99 322L327 230', w='M99 322L234 86';
    return section('Compare directions','<div class="dot-board vectorpanel"><svg viewBox="0 0 420 400" role="img" aria-label="Illustrative comparison with a query vector and two feature directions">'+
      '<path d="M99 54v268h258" stroke="#616560" fill="none"/><path d="'+q+'" stroke="'+yellow+'" stroke-width="4"/><path d="'+v+'" stroke="'+pinkColor+'" stroke-width="4"/><path d="'+w+'" stroke="'+truthColor+'" stroke-width="4"/>'+
      '<circle cx="294" cy="142" r="5" fill="'+yellow+'"/><circle cx="327" cy="230" r="5" fill="'+pinkColor+'"/><circle cx="234" cy="86" r="5" fill="'+truthColor+'"/>'+
      '<text x="305" y="134" fill="'+yellow+'" class="label">query</text><text x="330" y="216" class="compare">tile A</text><text x="244" y="76" class="highlight">tile B</text>'+
      '<path d="M143 304A48 48 0 0 0 123 281" stroke="'+yellow+'" stroke-width="1.5" fill="none"/></svg>'+
      '<div class="equation-card">'+mathTag('cosine')+'<p>Choose the highest of 400 scores.</p></div></div>');
  }
  function ranked(m,k) {
    return m.maps[k].map((score,i)=>({score,i})).sort((a,b)=>b.score-a.score||a.i-b.i);
  }
  function firstRank(){
    const m=D.opening, a=ranked(m,'0'), position=a.findIndex(q=>q.i===m.truth), colors=[pinkColor,'#ddd8cc','#ddd8cc','#ddd8cc','#ddd8cc',truthColor];
    const axis=x=>192+(x-.94)*20000;
    const guides=[.94,.95,.96,.97,.98].map(v=>'<path d="M'+axis(v)+' 40V408" stroke="#364542"/><text x="'+axis(v)+'" y="448" text-anchor="middle">'+v.toFixed(2)+'</text>').join('');
    const marks=a.slice(0,position+1).map((row,i)=>{
      const y=66+i*60,c=colors[i]||'#ddd8cc',label=i===0?'Old address':i===position?'True brick':'';
      return '<text x="163" y="'+(y+10)+'" text-anchor="end" style="fill:'+c+'">'+label+
       '</text><line x1="'+axis(.94)+'" y1="'+y+'" x2="'+axis(row.score)+'" y2="'+y+'" stroke="'+c+'" stroke-width="3"/>'+
       '<circle cx="'+axis(row.score)+'" cy="'+y+'" r="7" fill="'+c+'"/>'+
       '<text x="'+(axis(row.score)+28)+'" y="'+(y+10)+'" style="fill:'+c+'">'+row.score.toFixed(4)+'</text>';
    }).join('');
    return section('Where did the correct tile rank?','<div class="new-score-plot"><svg viewBox="0 0 1060 485" role="img" aria-label="In the real brick crop, five tiles beat the geometrically corresponding tile; the original address is first.">'+guides+marks+
      '<text x="590" y="480" text-anchor="middle">Cosine similarity</text></svg></div>');
  }
  function margin(reveal){
    const m=D.loser, methods=['0','8'], vectors=methods.map(k=>ranked(m,k).slice(0,2)), axis=x=>250+(x-.962)*31500;
    const guides=[.962,.966,.970,.974,.978,.982].map(v=>'<path d="M'+axis(v)+' 82V350" stroke="#364542"/><text x="'+axis(v)+'" y="400" text-anchor="middle">'+v.toFixed(3)+'</text>').join('');
    const rows=vectors.map((v,i)=>{
      const y=151+i*139,[a,b]=v,c=i?pinkColor:truthColor,right=a.i===m.truth,
       sign=reveal?' <tspan fill="'+(right?truthColor:pinkColor)+'">'+(right?'Correct tile':'Wrong tile')+'</tspan>':'';
      return '<text x="215" y="'+(y+9)+'" text-anchor="end" fill="'+c+'">'+(i?'Remove 8':'Original')+'</text>'+
       '<line x1="'+axis(b.score)+'" y1="'+y+'" x2="'+axis(a.score)+'" y2="'+y+'" stroke="'+c+'" stroke-width="6"/>'+
       '<circle cx="'+axis(b.score)+'" cy="'+y+'" r="9" fill="#111817" stroke="'+c+'" stroke-width="3"/>'+
       '<circle cx="'+axis(a.score)+'" cy="'+y+'" r="9" fill="'+c+'"/>'+
       (reveal?'<text x="'+(i?465:720)+'" y="'+(y-31)+'">Lead '+(a.score-b.score).toFixed(4)+sign+'</text>':'');
    }).join('');
    const key='<circle cx="476" cy="45" r="8" fill="#e0ded4"/><text x="494" y="54">Winner</text>'+
      '<circle cx="745" cy="45" r="8" fill="#111817" stroke="#e0ded4" stroke-width="3"/><text x="765" y="54">Runner-up</text>';
    return section(reveal?'A louder wrong answer':'Which winner is farther ahead?',
      '<div class="new-score-plot margin-view"><figure><img src="'+src('rocket-thumb')+'" alt="Actual launch photograph used in both score rankings">'+
      '</figure><svg viewBox="0 0 1105 457" role="img" aria-label="'+(reveal?'On the launch photograph, the debiased peak is higher but its lead is much smaller, and its best tile is wrong.':'The same launch patch has two top-two score pairs.')+'">'+key+guides+rows+
      '<text x="565" y="440" text-anchor="middle">Cosine similarity</text></svg></div>');
  }
  function noise() {
    let [x,y]=coords(D.probe.query);
    const nearby=[[64,0],[-64,0],[0,64],[0,-64]].map(([dx,dy])=>'<rect x="'+(x+dx)+'" y="'+(y+dy)+'" width="16" height="16" fill="none" stroke="#0b0e0c" stroke-width="4"/><rect x="'+(x+dx)+'" y="'+(y+dy)+'" width="16" height="16" fill="none" stroke="'+truthColor+'" stroke-width="2"/>').join('');
    return section('Independent noise inputs','<div class="lab-grid" id="noise-visual"><figure><div><img src="'+src('noise-a')+
      '" alt="First independently sampled Gaussian RGB input"><svg viewBox="0 0 320 320" aria-hidden="true">'+box(D.probe.query,yellow)+'</svg></div></figure>'+
      '<figure><div><img src="'+src('noise-b')+'" alt="Second independently sampled Gaussian RGB input"><svg viewBox="0 0 320 320" aria-hidden="true">'+nearby+box(D.probe.query,pinkColor)+'</svg></div></figure></div>');
  }
  function probe(after) {
    const row=(label,k)=>{
      const b=D.probe.maps[k];
      return '<div class="probe-row"><span>'+label+'</span><div class="probe-track" aria-label="'+label+': mean cosine at same address '+ff(b.same,3)+
        '; mean cosine four patches away '+ff(b.offset,3)+'"><span class="connector" style="left:'+(100*b.offset)+'%;width:'+(100*b.gap)+
        '%"></span><i class="displaced" style="left:'+(100*b.offset)+'%"></i><i class="same-position" style="left:'+(100*b.same)+'%"></i></div></div>';
    };
    let rows=row('Original','0');
    if(after) rows+=row('Remove 8','8')+row('Random 8','random');
    return section(after?'Noise still favors the same address':'Similarity without shared pixels',
      '<div class="probe-wrap" id="noise-probe">'+rows+'</div><div class="probe-tail" style="top:'+(after?438:267)+'px"><div class="ticks"><span>0</span><span>0.25</span><span>0.50</span><span>0.75</span><span>1.00</span></div></div>'+
      '<div class="probe-legend" style="top:'+(after?552:390)+'px"><span class="same">Same address</span><span class="offset">Four patches away</span></div>'+
      '<div class="probe-gap" style="top:'+(after?542:380)+'px">'+(after?'Gap '+ff(D.probe.maps['0'].gap,3)+' → '+ff(D.probe.maps['8'].gap,3):'Mean cosine')+'</div>');
  }
  function basis() {
    const tiles=D.fit_sample.flat().map(v=>'<i style="'+ink(v)+'"></i>').join('');
    return section('Fit directions on a third noise draw','<div class="basis-flow"><figure class="basis-figure"><img src="'+src('noise-basis')+
      '" alt="Gaussian sample used only to fit the singular vectors"><figcaption>Gaussian input for the SVD</figcaption></figure><div class="arrow" aria-hidden="true">→</div>'+
      '<div class="basis-right"><p class="figure-number">400 × 384</p><div class="basis-cell" aria-hidden="true">'+tiles+'</div><p>Rows are patch vectors</p></div></div>'+
      '<p class="basis-foot">Keep the top k right singular directions.</p>');
  }
  function residual() {
    return section('Remove a component, not a patch','<div class="dot-board vectorpanel"><svg viewBox="0 0 420 400" role="img" aria-label="Illustrative feature decomposed into the selected direction and its perpendicular residual">'+
      '<path d="M81 63v266h254" stroke="#5b625c" fill="none"/><path d="M81 329L276 102" stroke="'+yellow+'" stroke-width="4"/>'+
      '<path d="M81 329h195" stroke="'+pinkColor+'" stroke-width="4"/><path d="M81 329V102" stroke="'+truthColor+'" stroke-width="4"/>'+
      '<path d="M81 102h195v227" stroke="#b8bcb4" stroke-width="1.5" stroke-dasharray="7 6" fill="none"/>'+
      '<path d="M98 329v-17H81" stroke="#b8bcb4" fill="none"/><text x="288" y="106" class="label">f</text><text x="104" y="373" class="compare">removed</text><text x="93" y="80" class="highlight">kept</text></svg>'+
      '<div class="equation-card" style="font-size:36px">'+mathTag('residual')+'<p>Project both images, then score cosine again.</p></div></div>');
  }
  function algebra() {
    return section('What is zero afterward?','<div class="math-appendix">'+
      '<div class="line">'+mathTag('basis')+'</div><div class="line">'+mathTag('check')+
      '</div><p class="math-note">Zero along these directions. No promise about the rest.</p></div>');
  }
  function calUI() {
    return '<div id="calibration"><div class="cal-header"><h2>Four calibration photographs</h2><output id="cal-out" for="rank-control"></output></div>'+
      '<div class="cal-plot" id="cal-plot"></div><div class="science-slider">'+
      '<label for="rank-control">Directions removed<output id="rank-val" for="rank-control"></output></label>'+
      '<input id="rank-control" type="range" min="0" max="'+(D.cal.length-1)+'" step="1" value="0">'+
      '<div aria-hidden="true" class="ticks">'+[[0,'0'],[2,'8'],[5,'32'],[8,'96'],[11,'256']].map(([i,label])=>'<span style="left:'+(i/(D.cal.length-1)*100)+'%">'+label+'</span>').join('')+
      '</div></div><p class="cal-sub">Exact matches among 1,600 queries</p></div>';
  }
  function calGraph(i) {
    const xs=j=>88+j*76.4, ys=p=>286-(p-75)*9.5;
    const pts=D.cal.map((r,j)=>[xs(j),ys(100*r.exact/r.n)]);
    const selected=D.cal[i], [x,y]=pts[i];
    const guides=[75,80,85,90,95,100].map(p=>
      '<path d="M76 '+ys(p)+'H944" stroke="#3c443c"/><text x="66" y="'+(ys(p)+8)+'" text-anchor="end">'+p+'%</text>').join('');
    return '<svg viewBox="0 0 1050 325" role="img" aria-label="Exact-match percentage by preregistered projection rank">'+guides+
      '<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+truthColor+'" stroke-width="3"/>'+
      pts.map(([px,py])=>'<circle cx="'+px+'" cy="'+py+'" r="4.9" fill="'+truthColor+'"/>').join('')+
      '<path d="M'+x+' '+y+'V290" stroke="'+yellow+'" stroke-width="2" stroke-dasharray="5 6"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="9" fill="'+yellow+'" stroke="#20221f" stroke-width="2"/></svg>';
  }
  function mountCal() {
    const rankInput=panel.querySelector('#rank-control');
    const refresh=()=>{
      const i=rankInput.valueAsNumber, r=D.cal[i];
      rankInput.setAttribute('aria-valuetext',r.k+' directions removed');
      panel.querySelector('#rank-val').textContent=': '+r.k;
      panel.querySelector('#cal-out').textContent=pct(r.exact,r.n,2);
      panel.querySelector('#cal-plot').innerHTML=calGraph(i);
    };
    rankInput.addEventListener('input',refresh); refresh();
  }
  function freeze() {
    const thumbs=names=>names.map(n=>'<img src="'+src(n+'-thumb')+'" alt="'+n+' sample photograph">').join('');
    return '<div class="partition"><div><h3>Rank selection</h3><div class="tiles">'+thumbs(D.partition.cal)+'</div><p class="frozen">Lock 8.</p></div>'+
      '<div class="rule"><h3>Hold-out test</h3><div class="tiles">'+thumbs(D.partition.test)+'</div>'+
      '<p>Whole photographs stay on one side.</p></div></div>';
  }
  function testRow(label,key,kind) {
    const d=D.test[key],w=100*d.exact/d.n;
    return '<div class="test-row '+kind+'" data-method="'+key+'"><span class="label">'+label+'</span>'+
      '<div class="meter" aria-hidden="true"><span class="fill" style="width:'+w+'%"></span></div>'+
      '<span class="quant value">'+pct(d.exact,d.n,2)+'</span></div>';
  }
  function tests(n) {
    const rows=[testRow('Original','0','raw'),testRow('Remove 8','8','projection'),testRow('Random 8','random','random')];
    return section('Exact matches on the hold-out set','<div class="test-wrap" id="test-evidence"><div class="test-rows">'+rows.slice(0,n).join('')+
      '</div><div class="test-ticks"><span>0%</span><span>100%</span></div><p class="test-denom">'+locale(D.test['0'].n)+
      ' queries, five shifted photographs</p></div>');
  }
  function perImage() {
    const display={chelsea:'Chelsea',rocket:'Launch',camera:'Camera',gravel:'Gravel',clock:'Clock'};
    const rows=D.rows.map(d=>{
      const a=100*d.methods['0'].exact/d.methods['0'].n,b=100*d.methods['8'].exact/d.methods['8'].n;
      return '<div class="micro-row"><img src="'+src(d.image+'-thumb')+'" alt=""><label>'+display[d.image]+
        '</label><div class="axis" title="'+display[d.image]+': '+a.toFixed(2)+'% to '+b.toFixed(2)+'%"><span style="left:'+Math.min(a,b)+'%;width:'+Math.abs(a-b)+'%"></span><i style="left:'+a+'%"></i><b style="left:'+b+'%"></b></div></div>';
    }).join('');
    return section('The gain was not evenly spread','<div class="photo-rows">'+rows+
      '<div class="micro-axis"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div></div>'+
      '<div class="micro-key">○ Original &nbsp;&nbsp; <b>◆ Remove 8</b></div>');
  }
  function paired() {
    return section('The same 2,000 queries, paired','<div class="large-summary"><div class="repaired"><strong>'+D.test['8'].fixed+
      '</strong><p>Wrong → right</p></div><div class="broken"><strong>'+D.test['8'].broken+
      '</strong><p>Right → wrong</p></div></div>');
  }
  function address() {
    return section('Did the old address beat the true tile?','<div class="large-summary"><div><strong>'+D.test['0'].old_over_true+
      '</strong><p>Original features</p></div><div class="repaired"><strong>'+D.test['8'].old_over_true+
      '</strong><p>After removing 8 directions</p></div></div><p class="subline">A two-tile comparison, not the full error count.</p>');
  }
  function aligned() {
    const a=D.aligned['0'];
    return section('If the window stays put','<div class="count-tile">'+locale(a.n)+'<small> / '+locale(a.n)+'</small></div>'+
      '<p class="callout">The old address was the true tile in every aligned query.</p>'+
      '<p class="subline">Here, both feature methods also got all 500 matches right.</p>');
  }
  function showPanel(kind,prior) {
    if(prior.startsWith('test-')&&kind.startsWith('test-')&&panel.querySelector('.test-rows')){
      const n={'test-raw':1,'test-both':2,'test-random':3}[kind], node=panel.querySelector('.test-rows');
      const cfg=[['Original','0','raw'],['Remove 8','8','projection'],['Random 8','random','random']];
      while(node.children.length>n)node.lastElementChild.remove();
      while(node.children.length<n)node.insertAdjacentHTML('beforeend',testRow(...cfg[node.children.length]));
      return;
    }
    const views={
      patch, dot, noise, 'first-rank':firstRank, 'margin-hold':()=>margin(false),'margin-reveal':()=>margin(true), 'noise-raw':()=>probe(false), basis, residual, algebra,
      calibrate:calUI, freeze,
      'test-raw':()=>tests(1),'test-both':()=>tests(2),'test-random':()=>tests(3),
      'per-image':perImage,paired,address,'noise-after':()=>probe(true),aligned,
      references:()=>'<div class="ref-view"><h2>References and credits</h2><div id="references"></div></div>',
    };
    panel.innerHTML=views[kind]();
    if(kind==='calibrate')mountCal();
    if(kind==='references')TalkSources.render(panel.querySelector('#references'),TalkSources.collect(beats),{columns:2});
    panel.querySelectorAll('[data-math]').forEach(n=>{
      try{window.katex.render(math[n.dataset.math],n,{throwOnError:true,displayMode:false});}
      catch(error){n.textContent=math[n.dataset.math];console.error(error);}
    });
  }
  const nav = ProjectionControls.mount({count:beats.length,goTo:n=>show(n,{seek:Math.abs(n-current)>1}),replayAtEnd:true});
  function flash(el,span) {
    el.classList.remove(span); void el.offsetWidth; el.classList.add(span);
  }
  function show(n,{seek=false}={}) {
    const i=Math.max(0,Math.min(beats.length-1,n|0));
    if(i===current)return;
    if(playing){root.getAnimations({subtree:true}).forEach(a=>a.play());playing=false}
    const b=beats[i], k=b.mode, prior=mode;
    current=i;mode=k;
    if(seek){document.body.classList.add('seek');requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.remove('seek')));}
    const usePhoto=Boolean(shots[k]), useReg=k.startsWith('register-'), usePanel=!usePhoto&&!useReg;
    root.dataset.beat=String(i+1);
    nav.update(i);
    photos.dataset.layout=usePhoto?(k==='cover'?'cover':'pair'):'off';
    photos.setAttribute('aria-hidden',String(!usePhoto));
    if(coverAria()) document.querySelector('#title').removeAttribute('aria-hidden');
    else document.querySelector('#title').setAttribute('aria-hidden','true');
    photos.querySelector('.target').setAttribute('aria-hidden',String(!usePhoto||k==='cover'));
    photos.querySelector('.reference').setAttribute('aria-hidden',String(!usePhoto||k==='end'));
    if(usePhoto)showPhotos(...shots[k]);
    reg.hidden=!useReg;
    if(useReg){register(k==='register-move',!seek);if(!prior.startsWith('register-'))flash(reg,'switched');}
    panel.hidden=!usePanel;
    if(usePanel){
      showPanel(k,prior);
      if(!(prior.startsWith('test-')&&k.startsWith('test-')))flash(panel,'switched');
    }else panel.innerHTML='';
    document.querySelector('#live').textContent=b.name;
    try{history.replaceState(null,'','#'+(i+1));}catch(error){ if(location.hash!=='#'+(i+1)) location.hash=String(i+1); }
    dispatchEvent(new CustomEvent('dense:beat',{detail:{index:i,name:b.name,sources:b.sources}}));
    function coverAria(){return k==='cover';}
  }
  function key(event) {
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.target.matches('input,button,a,textarea,select'))return;
    const keys={ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,Enter:1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1};
    if(Object.hasOwn(keys,event.key)){event.preventDefault();show(current+keys[event.key]);}
    else if(event.key==='Home'||event.key.toLowerCase()==='r'){event.preventDefault();show(0,{seek:true});}
    else if(event.key==='End'){event.preventDefault();show(beats.length-1,{seek:true});}
    else if(event.key.toLowerCase()==='p'){
      const active=root.getAnimations({subtree:true}); if(active.length){playing=!playing;active.forEach(a=>playing?a.pause():a.play());}
    }
  }
  function resize(){
    const z=Math.min(innerWidth/1280,innerHeight/720);
    document.documentElement.style.setProperty('--z',String(z));
    document.documentElement.style.setProperty('--hit',String(Math.max(44,Math.ceil(44/z)))+'px');
  }
  function hash(){
    const k=Number(location.hash.slice(1));
    show(Number.isInteger(k)&&k>=1&&k<=beats.length?k-1:0,{seek:true});
  }
  addEventListener('resize',resize);resize();
  addEventListener('keydown',key);
  addEventListener('hashchange',hash);
  window.DenseTalk={get current(){return current},beats};
  hash();
})();
