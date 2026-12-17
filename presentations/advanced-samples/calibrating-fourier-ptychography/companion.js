
(()=>{'use strict';
 const size=48, s0=[-5,0,4], N=11, grid='#465667', C={ink:'#f5edda',mut:'#becad0',teal:'#85dfd0',pink:'#ffb2cc',yellow:'#ffd54a',dim:'#304154',dark:'#121b25'};
 const base=['Zheng, Horstmeyer and Yang, Nature Photonics (2013), Fig. 1 and Methods: Fourier regions swept by tilted illuminations','https://pmc.ncbi.nlm.nih.gov/articles/PMC4169052/#F1'];
 const cal=['Eckert, Phillips and Waller, Applied Optics (2018), §2: brightfield initialization and spectral correlation','https://doi.org/10.1364/AO.57.005434'];
 const cal2=['Eckert, Phillips and Waller, Berkeley Waller Lab: paper and experimental software','https://www.laurawaller.com/opensource/'];
 const S=[['Title',[]],['What the detector sees',[base]],['The brightness measurement',[base]],['Hold two illuminations',[base,cal]],['Shift the reference together',[cal]],['Check the same two images',[cal]],['Hold back the third exposure',[cal]],['Try the third exposure',[cal]],['A fresh specimen and angle',[base,cal]],['Reveal the fresh observation',[base,cal]],['References',[base,cal,cal2]]].map(([title,sources])=>({title,sources}));
 const svg=document.querySelector('#stage-art'), math=document.querySelector('#math'), probe=document.querySelector('#probe'), drift=document.querySelector('#drift'), refs=document.querySelector('#sources');
 const object=Array.from({length:size},(_,j)=>{
    const a=j>=5&&j<20&&Math.trunc((j-5)/3)%2===0;
    const b=j>=26&&j<42&&Math.trunc((j-26)/2)%2===0;
    return (a?.27:0)+(b?.43:0)+.32+.065*Math.cos(j*Math.PI/10)
 });
 const complex=(a,t)=>[a*Math.cos(t),a*Math.sin(t)], sum=vs=>vs.reduce((v,w)=>[v[0]+w[0],v[1]+w[1]],[0,0]), sq=([a,b])=>a*a+b*b;
 const dft=a=>a.map((_,k)=>sum(a.map((v,j)=>complex(v/size,-2*Math.PI*k*j/size))));
 const spectrum=dft(object);
 const transferObject=object.map((_,j)=>.44+.17*Math.sin(j*2*Math.PI*3/size)+.13*Math.cos(j*2*Math.PI*9/size)+.14*Math.sin(j*2*Math.PI*5/size));
 const transferSpectrum=dft(transferObject), freshShift=7;
 const wrap=k=>((k%size)+size)%size, shifts=Array.from({length:11},(_,j)=>j-5), gain=k=>shifts.includes(k)?1:0;
 const forward=(s,origin,coeffs=spectrum)=>object.map((_,x)=>sq(sum(shifts.map(q=>{
    const [r,i]=coeffs[wrap(q+s-origin)], [Re,Im]=complex(gain(q),2*Math.PI*q*x/size);
    return [r*Re-i*Im,r*Im+i*Re];
 }))));
 const original=s0.map(s=>forward(s,0));
 const transferObs=forward(freshShift,0,transferSpectrum);
 const transferA=forward(freshShift+2,2,transferSpectrum);
 const transferB=forward(freshShift,2,transferSpectrum);
 const err=(a,b)=>Math.sqrt(a.reduce((v,x,j)=>v+(x-b[j])**2,0)/a.length);
 const arts=(x,y,title,n=31,c=C.ink,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" fill="'+c+'" text-anchor="'+anchor+'">'+title+'</text>';
 const rect=(x,y,w,h,c,ext='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+ext+'/>';
 const line=(x,y,a,b,c=grid,w=2,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
 const path=(v,x,y,w,h,max,c,ext='')=>'<polyline points="'+v.map((a,j)=>(x+j*w/(v.length-1)).toFixed(3)+','+(y-h*a/max).toFixed(3)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="4" '+ext+'/>';
 const textTitle=t=>arts(93,97,t,48);
 function strips(x,y,w,h,a){return a.map((v,j)=>rect(x+j*w/a.length,y,w/a.length+.4,h,'rgb('+[.50,.92,.84].map(f=>Math.round(255*(.14+v*.79)*f)).join(',')+')')).join('')}
 function chart(k,o,x=111,y=443,w=1044,h=216,color=C.teal,label='Object frequency bins',outline=false){
  const ix=j=>x+w*(j+17)/34;
  let s='', active=k===null?[]:shifts.map(q=>q+k);
  if (outline && k!==null) {
   s+=rect(ix(k-5)-14,y-h-33,ix(k+5)-ix(k-5)+28,h+46,'#263747','rx="5" stroke="'+color+'" stroke-width="2"');
  }
  for(let j=-17;j<=17;j++){
    const a=Math.sqrt(sq(spectrum[wrap(j-o)]));
    const is=active.includes(j), ht=h*a/.51;
    s+=rect(ix(j)-8,y-ht,16,ht,is||k===null?color: C.dim);
    if(j%5===0)s+=arts(ix(j),y+39,j,21,C.mut,'middle');
  }
  return s+line(x-9,y,w+x+9,y,C.mut)+arts(x,y+Math.max(66,h*.49),label,25,C.mut);
 }
 const header=(p,name)=>arts(125,p,name,26,C.mut);
 const band=(i,y,h=120)=>path(original[i],116,y,1012,h,.84,C.teal);
 const predict=(i,y,e,h=120)=>path(forward(s0[i]+2+e,2),116,y,1012,h,.84,C.pink,'stroke-dasharray="8 4"');
 const axes=(y,what)=>line(116,y,1128,y)+arts(1128,y+30,what,22,C.mut,'end');
 const arrow=(x,y,x2,y2,c=C.yellow)=>line(x,y,x2,y2,c,3)+'<path d="M'+(x2-12)+' '+(y2-7)+'L'+x2+' '+y2+'L'+(x2-12)+' '+(y2+7)+'" fill="none" stroke="'+c+'" stroke-width="3"/>';
 const compare=(tick)=>Math.abs(tick-Math.round(tick))>.0001;
 let at=0, animation=null, f=0, replayTarget=0, paused=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(t){
   const i=Math.round(t), delta=drift.valueAsNumber, interp=Math.min(1, Math.max(0,t)), opening=t>=0&&t<=1;
   let a='';
   math.hidden=i!==2; probe.hidden=i!==7;refs.hidden=i!==10;
   if(i===2&&!math.firstChild)katex.render('I_s(x)=\\left|\\mathcal F^{-1}\\left[P(q)\\, O(q+s)\\right](x)\\right|^2',math,{throwOnError:true,displayMode:true});
   if(opening){
     const x=675-558*interp,w=505+512*interp,y=166+75*interp,h=380-139*interp;
     a+=strips(x,y,w,h,object);
     if(interp<.72)a+='<g opacity="'+(1-interp/.72)+'">'+arts(83,247,'Calibrating Fourier',59)+arts(83,332,'Ptychographic',59)+arts(83,417,'Microscopes',59)+'</g>';
     if(interp>.82)a+='<g opacity="'+((interp-.82)/.18)+'">'+arts(110,105,'One specimen. What changes when the light moves?',45)+arts(118,542,'Simulated specimen',24,C.mut)+arts(118,596,'Compare the same fine bars under two lighting angles.',30)+'</g>';
   } else if(i===2){
     a=textTitle('Slide the frequency window, not the specimen.')+
       chart(0,0,109,475,508,232,C.teal,'Fourier bins q, light straight on',true)+
       arts(678,319,'Light angle chooses the bins.',30,C.teal)+
       arts(678,381,'The lens passes eleven bins here.',27)+
       arts(678,450,'The detector squares field magnitude.',27);
   } else if(i===3){
     a=textTitle('Two angles see overlapping frequencies.')+
       chart(-5,0,125,366,1011,138,C.teal,'Left illumination, s = −5',true)+
       chart(0,0,125,605,1011,138,C.pink,'Center illumination, s = 0',true);
   } else if(i===4){
     a=textTitle('What if both position grids slip by two bins?')+
       chart(-5,0,111,360,1027,126,C.teal,'Original object and left window',true)+
       chart(-3,2,111,604,1027,126,C.pink,'Reindexed object and left window',true)+arrow(535,444,615,444);
   } else if(i===5){
     a=textTitle('Same bins. Same camera image.')+
       header(178,'Left illumination')+axes(353,'Position on synthetic specimen')+band(0,353)+predict(0,353,0)+
       header(427,'Center illumination')+axes(602,'Position on synthetic specimen')+band(1,602)+predict(1,602,0)+
       arts(1098,190,'Identical samples',25,C.yellow,'end')+arts(1098,439,'Identical samples',25,C.yellow,'end');
   } else if(i===6){
     a=textTitle('Which frequency leaves the held window?')+
       chart(6,2,120,335,1006,100,C.teal,'A: shared shift (+2)',true)+
       chart(8,2,120,539,1006,100,C.pink,'B: extra shift on the third window (+4 total)',true)+
       arts(117,658,'Same reindexed specimen spectrum. Only the window changes.',27,C.ink);
   } else if(i===7){
     const dif=err(original[2],forward(s0[2]+2+delta,2));
     a=textTitle('Compare to the third exposure.')+
       header(160,'Synthetic detector intensity')+axes(436,'Position on the same specimen')+
       band(2,436,228)+predict(2,436,delta,228)+
       line(133,497,166,497,C.teal,4)+arts(178,506,'Expected measurement',24,C.teal)+
       line(512,497,548,497,C.pink,4,'stroke-dasharray="7 4"')+arts(559,506,'Prediction at this angle',24,C.pink)+
       arts(141,623,dif.toFixed(4),52,dif===0?C.teal:C.yellow)+arts(141,659,'RMS intensity mismatch',24,C.mut);
     document.querySelector('#offset').textContent=delta+(Math.abs(delta)===1?' bin':' bins');
     drift.setAttribute('aria-valuetext',delta+' frequency bins; RMS '+dif.toFixed(4));
   } else if(i===8||i===9){
     const reveal=i===9,y=471,x=117,w=1005;
     a=textTitle(reveal?'The shared shift still predicts the image.':'A fresh specimen at a new angle')+
       strips(x,150,w,84,transferObject)+arts(117,271,'Second simulated specimen; fourth illumination',24,C.mut)+
       axes(y,'Position on this specimen')+
       path(transferA,x,y,w,159,.62,C.teal)+path(transferB,x,y,w,159,.62,C.pink,'stroke-dasharray="8 6"');
     if(reveal){
       a+=path(transferObs,x,y,w,159,.62,C.yellow,'stroke-dasharray="3 5"')+
          arts(116,613,'A error: '+err(transferA,transferObs).toFixed(4),31,C.teal)+
          arts(471,613,'B error: '+err(transferB,transferObs).toFixed(4),31,C.pink)+
          arts(831,613,'Held observation',29,C.yellow);
     }else a+=arts(116,613,'Same reindexing (A)',29,C.teal)+arts(553,613,'Extra offset on this angle (B)',29,C.pink)+
              arts(116,657,'Which prediction would you trust before seeing the observation?',25,C.ink);
   }
   svg.innerHTML=a; svg.setAttribute('aria-label',S[i].title);
 }
 const dimension=()=>document.documentElement.style.setProperty('--fit',Math.min(innerWidth/1280,(innerHeight-31)/720));
 const nav=ProjectionControls.mount({count:N,goTo:j=>go(j,false),replayAtEnd:true});
 document.querySelector('.projection-seek input').dataset.guilloche='off';
 TalkSources.render(document.querySelector('#references'),TalkSources.collect(S),{columns:1});
 const stat=document.querySelector('#position');
 function frame(t){if(!animation||paused)return;const p=Math.min(1,animation.p+(t-animation.t)/1000);
   animation.last=p; const u=p*p*(3-2*p); f=animation.from+(animation.to-animation.from)*u;draw(f);
   if(p<1)replayTarget=requestAnimationFrame(frame);else{animation=null;draw(at)}
 }
 function go(n,m=true){
   n=Math.max(0,Math.min(N-1,n));
   cancelAnimationFrame(replayTarget);animation=null;paused=false;
   const old=f;at=n;nav.update(n);stat.textContent=S[n].title+', '+(n+1)+' of '+N;
   if(m&&!reduced.matches&&n<=1&&old<=1&&n!==old){animation={from:old,to:n,t:performance.now(),p:0,last:0};replayTarget=requestAnimationFrame(frame)}
   else {f=n;draw(n)}
 }
 function pause(){if(!animation)return;paused=!paused; if(paused)cancelAnimationFrame(replayTarget); else {animation.p=animation.last;animation.t=performance.now();replayTarget=requestAnimationFrame(frame)}}
 addEventListener('resize',dimension);dimension();
 drift.addEventListener('input',()=>draw(at));
 addEventListener('keydown',e=>{
  if(['INPUT','A','BUTTON'].includes(e.target.tagName))return;
  const f={'ArrowRight':()=>go(at===N-1?0:at+1),'ArrowLeft':()=>go(at-1),'PageDown':()=>go(at+1),'PageUp':()=>go(at-1),'Home':()=>go(0,false),'End':()=>go(N-1,false),'r':()=>{const n=at??1;go(Math.max(0,n-1),false);go(n||1);},'p':pause,' ':pause}[e.key];
  if(f){e.preventDefault();f();}
 });
 window.FourierCompanion={go,offsetError:e=>err(original[2],forward(6+e,2)),overlap:()=>[err(original[0],forward(-3,2)),err(original[1],forward(2,2))], transfer:()=>[err(transferA,transferObs),err(transferB,transferObs)]};
 go(0,false);
})();

