/* All imagery is procedural. One camera's coordinates are in model.js. */
(function(root,factory){
  if(typeof module!=='undefined'&&module.exports)module.exports=factory(require('./model.js'));
  else root.makeCoveStage=factory(root.CoveModel);
})(globalThis,function(M){
'use strict';
const W=1440,H=810, TAU=Math.PI*2;
const INK='#F2F0E9', COOL='#86D8CA', Y='#FFD54A', G='#111111', RED='#FA8576', PINK='#F2A3C6',GREY='#BDBBB5',RULE='#494946';
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const unit=(x,a,b)=>ease((x-a)/(b-a));
const mix=(a,b,t)=>a+(b-a)*t;
const shift=(a,b,t)=>a.map((q,i)=>mix(q,b[i],t));
const coords=['A','B','C','D','E','F','G','H'];
const query=M.query;
const methods=['Frame','Visit','Cove'];
const tex={
 size:String.raw`8\times2\times3\times4=192\ \text{frames}`,
 pool:String.raw`\frac{\text{correct held-out predictions}}{\text{frames scored once}}`,
 masked:String.raw`\frac{${M.cover.covered.hits}}{${M.cover.covered.n}}=${Math.round(100*M.cover.covered.accuracy)}\%`,
 clip:String.raw`\big(41\%,\,1\big)\longmapsto\text{Left}`,
 visit:String.raw`\frac{16\times8}{192}=\frac23`,
 nearest:String.raw`\lvert 53-41\rvert = 12\ \text{percentage points}`,
 two:String.raw`2 \times 4 = 8\ \text{correct frames}`,
 sites:String.raw`\frac{4\times16+4\times8}{192}=\frac{96}{192}=50\%`,
 selection:String.raw`\binom42\,\binom42=6\times6=36`,
 pair:String.raw`36\div2=18\ \text{partitions}`
};
function make(ctx,createSurface){
  const C=ctx, cache=new Map();let p=1,s=M.initials(),math=[],words=[],track=null;
  function opacity(a,f){if(a<=.00001)return;C.save();C.globalAlpha*=clamp(a);f();C.restore();}
  function phase(a,b=a,fade=.42){return unit(p,a-fade,a)*(1-unit(p,b,b+fade));}
  function view(a,b,func,f=.42){if(typeof b==='function'){func=b;b=a;}opacity(phase(a,b,f),func);}
  function line(x1,y1,x2,y2,col=RULE,w=2,dash=[]){C.save();C.strokeStyle=col;C.lineWidth=w;C.setLineDash(dash);C.beginPath();C.moveTo(x1,y1);C.lineTo(x2,y2);C.stroke();C.restore();}
  function box(x,y,w,h,col,stroke=null,lw=2){if(col){C.fillStyle=col;C.fillRect(x,y,w,h);}if(stroke){C.strokeStyle=stroke;C.lineWidth=lw;C.strokeRect(x,y,w,h);}}
  function circle(x,y,r,c,stroke=null,lw=2){if(r<=0)return;C.beginPath();C.arc(x,y,r,0,TAU);if(c){C.fillStyle=c;C.fill();}if(stroke){C.strokeStyle=stroke;C.lineWidth=lw;C.stroke();}}
  function arrow(x,y,dx,col=INK,w=4,head=12){if(Math.abs(dx)<2)return;const side=Math.sign(dx);line(x,y,x+dx,y,col,w);line(x+dx-side*head,y-head*.75,x+dx,y,col,w);line(x+dx-side*head,y+head*.75,x+dx,y,col,w);}
  function dir(x,y,z,c=INK,w=65){arrow(x-w/2*z,y,z*w,c,Math.max(2.5,w*.075),w*.22);}
  function check(x,y,b,r=10){if(b){line(x-r,y,x-r*.28,y+r*.7,COOL,4);line(x-r*.28,y+r*.7,x+r,y-r*.85,COOL,4);}else{line(x-r*.8,y-r*.8,x+r*.8,y+r*.8,RED,4);line(x-r*.8,y+r*.8,x+r*.8,y-r*.8,RED,4);}}
  function txt(str,x,y,size=32,c=INK,anchor='center',weight=400,max=1344){
    if(C.globalAlpha<.001)return;
    const a=String(str);C.textBaseline='middle';C.textAlign=anchor;
    const font=()=>{C.font=weight+' '+size+'px "Fira Sans", sans-serif';};font();let width=C.measureText(a).width;
    if(width>max){size*=max/width;font();width=C.measureText(a).width;}
    const left=anchor==='center'?x-width/2:anchor==='right'?x-width:x;
    words.push({a,x:left,y:y-size*.49,w:width,h:size*.98,size,alpha:C.globalAlpha});
    C.fillStyle=c;C.fillText(a,x,y);
  }
  function prompt(str,y=82,size=45){txt(str,W/2,y,size,INK,'center',400,1308);}
  function formula(id,x,y,size=40){if(C.globalAlpha<.001)return;math.push({id,tex:tex[id],x,y,size,alpha:C.globalAlpha});}
  function foldMark(x,y,w,h,training){if(training)box(x,y,w,h,COOL);else box(x+1.35,y+1.35,w-2.7,h-2.7,'#281E24',PINK,2.7);}
  function legend(x,y,unused=false,word='Train',test='Score'){
    foldMark(x,y-11,23,22,true);txt(word,x+35,y+1,26,COOL,'left');
    foldMark(x+152,y-11,23,22,false);txt(test,x+187,y+1,26,PINK,'left');
    if(unused){line(x+325,y+10,x+347,y-10,GREY,3);txt('Keep out',x+363,y+1,26,GREY,'left');}
  }
  function backdrop(frame){
    if(cache.has(frame))return cache.get(frame);
    const a=createSurface(1728,972),g=a.getContext('2d');g.scale(1.2,1.2);
    let seed=30173;
    function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
    function quad(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
    function disc(x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill();}
    function poly(pts,c){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();}
    function stroke(pts,c,w){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke();}
    function gradient(x,y,X,Z,stops){const grad=g.createLinearGradient(x,y,X,Z);stops.forEach(([v,c])=>grad.addColorStop(v,c));return grad;}
    let sky=gradient(0,0,0,470,[[0,'#122a3c'],[.44,'#406473'],[.75,'#AE9290'],[.91,'#E9A883'],[1,'#F6C17D']]);
    quad(0,0,W,485,sky);
    let sun=g.createRadialGradient(981,383,20,981,383,410);
    sun.addColorStop(0,'#FFCA84C8');sun.addColorStop(.35,'#FFAC6F56');sun.addColorStop(1,'#FFB06F00');
    quad(0,0,W,490,sun);
    for(let k=0;k<35;k++){
      const x=rnd()*W,y=rnd()*294+45,w=rnd()*150+35,h=rnd()*17+3;
      for(let j=0;j<9;j++){const f=rnd()*w;
        g.beginPath();g.ellipse(x+f,y+Math.cos(f/w*3+j)*h*.38,12+rnd()*w*.41,(.1+.5*rnd())*h,-.04,0,TAU);
        g.fillStyle=j>4?'rgba(247,186,154,0.04)':'rgba(12,41,54,0.05)';g.fill();
      }
    }
    disc(981,383,46,'#FFE3A4');
    for(let j=0;j<3;j++){
      const a=[[0,487]];
      for(let x=0;x<=W;x+=5){
        const d=Math.abs(x-938)/930;
        const h=(Math.sin(x/(46+j*20)+j)*21+17*Math.sin(x/152-j*3)+Math.sin(x/19)*6+Math.sin(x/7)*2);
        a.push([x,491+j*18-(d*(160+j*22)+h*(d+.2))]);
      }
      a.push([W,498]);poly(a,['#9E7C76','#675E62','#324653'][j]);
    }
    quad(0,469,W,H-469,gradient(0,469,0,810,[[0,'#547A80'],[.35,'#255566'],[.72,'#163946'],[1,'#0B2530']]));
    for(let i=0;i<7800;i++){
      let depth=rnd(),y=469+360*depth, x=rnd()*W, scale=2+depth*6;
      let l=(1+rnd()*4)*scale;
      x+=Math.sin(i/35+frame*.75)*scale*.75;y+=Math.cos(x*.02+frame*.41)*depth*3;
      const reflection=Math.abs(x-981+23*Math.sin(y*.16))<(65+160*depth)*rnd();
      let col=reflection?(i%3?'#F6CC86A3':'#FFAD7B80'):(i%8===0?'#9FECE050':i%4===0?'#FFD9A332':'#07253739');
      stroke([[x,y],[x+l*.5,y-Math.sin(y)*.6*depth],[x+l,y+depth*.25]],col,.7+depth*1.65);
    }
    for(let band=0;band<4;band++){
      const y=544+band*66+7*Math.sin(band+frame*.38);
      for(let j=0;j<140;j++){
        const x=rnd()*W;cwave(g,x,y+Math.sin(x/94)*6+rnd()*8+Math.sin(x/30+frame*.4)*1.3,rnd()*48+9,.3+band*.1);
      }
    }
    const coast=[[0,594],[74,610],[161,674],[253,657],[302,664],[375,691],[543,665],[697,713],[737,729],[853,710],[955,782],[1184,809],[1440,835],[0,840]];
    poly(coast,'#10252D');
    for(let i=0;i<300;i++){
      const x=rnd()*1140, y=630+x*.167+rnd()*160+25*Math.sin(x/111),w=rnd()*65+8,h=rnd()*26+6;
      poly([[x-w,y+h],[x-w*.6,y],[x+w*.2,y-h*.27],[x+w,y+h*.41],[x+w*.72,y+h]],i%3?'#061A22':'#142F39');
      stroke([[x-w*.55,y],[x+w*.2,y-h*.27],[x+w,y+h*.41]],i%2?'#90746367':'#B4987688',1.3);
    }
    /* The centroid of the lower mast, not the moving fabric, is the feature. */
    let x=1440*query.x/100;
    const steel=gradient(x-15,0,x+15,0,[[0,'#142630'],[.24,'#364850'],[.63,'#7B7770'],[.85,'#E6BB85'],[1,'#675751']]);
    poly([[x-9,187],[x+9,187],[x+15,743],[x-15,743]],steel);
    for(const y of [249,603,674]){quad(x-16,y,32,11,'#0E212A');quad(x-16,y,30,3,'#E1B989');}
    disc(x,185,12,'#172C32');disc(x+3,182,6,'#F2AC64');
    poly([[x-42,737],[x+43,737],[x+56,763],[x-50,763]],'#192B30');quad(x-43,737,86,4,'#B69473');
    for(let i=0;i<3;i++){let u=751+i*62;stroke([[u,337-i*37],[u+10,333-i*37],[u+19,336-i*37],[u+30,331-i*37],[u+36,332-i*37]],'#4A4850',1.9);}
    cache.set(frame,a);return a;
  }
  function cwave(g,x,y,w,alpha){
    g.save();g.globalAlpha=alpha;g.strokeStyle='#AED9D4';
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.4,y-1.2,x+w,y+.9);g.stroke();g.restore();
  }
  function fabric(frame,flip){
    C.save();const x=1440*query.x/100;C.translate(x,221);C.scale(flip?1:-1,1);
    line(0,0,66,-54,'#E6BE8C',3);line(0,0,66,50,'#E6BE8C',3);
    const ys=(t,b)=>Math.sin(3.9*t+frame*.45)*t*15+29*t+Math.sin(t*8+frame*.7)*10*t+b*(52-27*t)*(1+.037*Math.cos(14*t-frame));
    const pt=t=>66+330*t;
    for(let i=0;i<7;i++){
      const l=i/7,h=(i+1)/7;C.beginPath();
      for(let j=0;j<=14;j++){const t=mix(l,h,j/14);C.lineTo(pt(t),ys(t,-1));}
      for(let j=14;j>=0;j--){const t=mix(l,h,j/14);C.lineTo(pt(t),ys(t,1));}
      C.closePath();const z=C.createLinearGradient(0,ys((l+h)/2,-1),0,ys((l+h)/2,1));const shades=i%2?['#FFF3D4','#E7D9BC','#907667']:['#FFD554','#F5A32D','#AC4C25'];
      z.addColorStop(0,shades[0]);z.addColorStop(.61,shades[1]);z.addColorStop(1,shades[2]);C.fillStyle=z;C.fill();C.strokeStyle=shades[1];C.lineWidth=1;C.stroke();
    }
    C.beginPath();C.ellipse(66,0,10,54,0,0,TAU);C.fillStyle='#9E4B20';C.fill();C.strokeStyle='#FFDA91';C.lineWidth=3;C.stroke();
    C.beginPath();C.ellipse(396,ys(1,0),4,25,0,0,TAU);C.fillStyle='#9E4B20';C.fill();
    C.restore();
  }
  function photo(x,y,w,h,frame=2,mask=0,flip=false){
    C.save();C.beginPath();C.rect(x,y,w,h);C.clip();
    const scale=Math.max(w/W,h/H),dx=(w-W*scale)*.27,dy=(h-H*scale)*.42;
    C.translate(x+dx,y+dy);C.scale(scale,scale);
    C.drawImage(backdrop(frame),0,0,W,H);
    fabric(frame,flip);
    if(mask>0){const a=mask*972;box(112,108,a,262,'#1C2026');for(let i=0;i<a;i+=34)line(112+i,109,112+i,369,'#2B3038',2);}
    C.restore();
    const mx=x+dx+W*scale*query.x/100;
    if(frame===query.frame)track={x:mx,y:y+dy+221*scale,tip:mx+(flip?1:-1)*396*scale};
  }
  function coast(){
    const f=unit(p,1,2),d=unit(p,2,3),settle=unit(p,3,4);
    const rect=shift(shift([0,0,1440,810],[197,160,1046,588.375],f),[735,270,307,172.6875],d);
    const intoGrid=unit(p,4,5);
    for(let k=0;k<4;k++){
      const base=[75+k*330,270,307,172.6875];
      const q=cell(2,0,k),target=[q[0],q[1],q[2],q[3]];
      const b=shift(k===2?rect:base,target,intoGrid);
      opacity(k===2?1:unit(d,.6,1),()=>{
        opacity(1-unit(p,4.55,4.97),()=>photo(...b,k));
        opacity(settle*(1-unit(p,4.65,5)),()=>box(b[0]-4,b[1]-4,b[2]+8,b[3]+8,null,k<2?COOL:PINK,3));
      });
    }
    if(p<2)opacity(1-unit(p,1,1.44),()=>{
      const shade=C.createRadialGradient(1240,139,28,1240,139,613);
      shade.addColorStop(0,'rgba(8,15,22,.65)');shade.addColorStop(.58,'rgba(8,15,22,.44)');
      shade.addColorStop(1,'rgba(8,15,22,0)');
      C.fillStyle=shade;C.fillRect(0,0,W,H);
      txt('When a Model',1371,108,69,INK,'right',400,596);
      txt('Remembers',1371,197,100,INK,'right',600,626);
      txt('the Camera',1371,294,100,INK,'right',600,640);
    });
    view(2,()=>{prompt('A new cove. Which way does the windsock point?',82,43);});
    view(3,4,()=>{
      prompt('Four frames from one burst',122,47);
      for(let i=0;i<4;i++)txt('Frame '+(i+1),229+i*330,491,28,i===2?Y:GREY);
    });
    view(3,()=>{txt('What moved between exposures?',720,631,38,COOL);});
    view(4,()=>{for(let j=0;j<2;j++){let x=394+j*660;line(x-306,554,x+306,554,j?PINK:COOL,3);txt(j?'Score':'Train',x,601,36,j?PINK:COOL);}});
  }
  function cell(i,c,f){return [197+c*169+(c>2?38:0)+32*f,195+i*55,26,33];}
  function contact(mode){
    const siteBoard=mode==='cove', frames=mode==='frame';
    const trace=frames?unit(p,8.39,9):mode==='visit'?unit(p,19.39,20)*(1-unit(p,20.15,20.93)):0;
    const rows=M.protocols[frames?0:siteBoard?2:1];
    const fadeIn=frames?unit(p,4.34,4.97):siteBoard?unit(p,20.22,20.92):unit(p,18.12,18.95);
    const shrink=frames?unit(p,9.05,9.94):siteBoard?unit(p,21,22):0;
    const swapped=frames?unit(p,7.08,7.94):0;
    const markCount=Math.floor(192*trace+.000001);
    let count=0;
    for(let i=0;i<8;i++){
      const y=211.5+i*55, a=fadeIn*(1-shrink);
      opacity(a*(siteBoard?1-unit(p,21,21.32):1),()=>txt(coords[i],119,y,29,i===2?Y:INK,'center',600));
      for(let c=0;c<6;c++)for(let f=0;f<4;f++){
        const r=M.records[i*24+c*4+f], local=cell(i,c,f);
        const reduced=frames?[850+(c*4+f)*18,278+i*26,14,17]:[134+i*166+(f-1.5)*1.6,367+(c-2.5)*3,2,4];
        const rect=shift(local,reduced,shrink);
        const initial=frames&&i===2&&c===0?unit(p,4.68,4.98):fadeIn;
        opacity(initial*(siteBoard?1-shrink*.75:1),()=>{
          const training=M.partition(mode,r)===0;
          if(r.id<markCount){
            const correct=rows.scored[r.id].correct;if(correct)count++;
            if(correct)box(...rect,COOL);
            else{box(...rect,'#341C1A');const [x,y,w,h]=rect;line(x+4,y+4,x+w-4,y+h-4,RED,3);line(x+w-4,y+4,x+4,y+h-4,RED,3);}
          }else{
            let t=frames?swapped:0;
            if(mode==='visit'&&p>=20)t=unit(p,20.2,20.94);
            const target=mode==='visit'?M.partition('cove',r)===0:!training;
            const match=training===target;
            if(match||t===0||t===1)foldMark(...rect,t===1?target:training);
            else {
              const [rx,ry,rw,rh]=rect,shrinkx=Math.max(.08,Math.abs(2*t-1));
              foldMark(rx+rw*(1-shrinkx)/2,ry,rw*shrinkx,rh,t<.5?training:target);
            }
          }
        });
      }
    }
    opacity(fadeIn*(1-shrink),()=>{
      for(let j=0;j<2;j++){const x=427+j*545;txt('Visit '+(j+1),x,139,27,GREY);line(x-232,169,x+232,169,RULE,2);}
    });
    if(frames){
      opacity(phase(5,6),()=>box(188,296,140,51,null,Y,2));
      opacity(phase(5,8),()=>legend(1045,666));
      view(5,()=>{formula('size',720,65,35);txt('Each block is one frame.',188,668,27,GREY,'left');});
      view(6,()=>{prompt('How many bursts put frames on both sides?',65,42);txt('Four frames per burst',187,667,29,INK,'left');});
      const overlap=Math.floor(48*unit(p,6.12,7)+.00001);
      opacity(1-unit(p,7.05,7.56),()=>{
        for(let i=0;i<overlap;i++){let [x,y]=cell(Math.floor(i/6),i%6,0);box(x-6,y-6,134,45,null,Y,1.8);}
        if(overlap>0)opacity(unit(p,6.41,6.62),()=>txt(overlap+' of 48 bursts cross the split',720,61,43,Y));
      });
      view(7,()=>{txt('No file appears twice.',188,668,28,GREY,'left');});
      view(8,()=>{prompt('Swap the two halves and fit again.',65,42);txt('96 frames per half: 48 left and 48 right',186,662,27,GREY,'left');});
    }else if(mode==='visit'){
      view(19,()=>{prompt('New visits to familiar coves',62,42);legend(1045,666);txt('Three bursts stay together.',188,668,28,GREY,'left');});
    }else{
      opacity(phase(21,21,.49),()=>{prompt('At C, which match can the model still find?',64,42);legend(1050,664);box(180,297,1039,49,null,Y,2);});
    }
    if(trace>0){
      opacity(unit(trace,0,.12)*(1-shrink)*(mode==='visit'?1-unit(p,20,20.36):1),()=>{txt(count+' correct out of '+markCount+' graded',720,64,42,INK);});
      if(frames)view(9,()=>{formula('pool',707,691,28);});
      else view(20,()=>{formula('visit',710,662,32);txt('Held-out visits, not a forecast',720,709,26,GREY);});
    }
    return count;
  }
  function maskAndTrace(){
    const t=unit(p,9.2,10),z=unit(p,11,12),shrink=unit(p,14,15);
    const [x,y,w,h]=shift(shift([108,239,641,360.56],[99,218,724,407.25],z),[297,264,155,92],shrink);
    const masked=unit(p,10,11)*(1-unit(p,11.36,12));
    opacity(t*(1-unit(p,14.6,15)),()=>photo(x,y,w,h,2,masked,!!s.flipped&&p>=13.55));
    view(10,()=>prompt('Cover every windsock. How many guesses change?',91,43));
    view(10,11,()=>{txt('Original score',1065,222,29,GREY);txt(M.cover.visible.hits+' / '+M.cover.visible.n,1065,538,36,COOL,'center',600);});
    view(11,()=>{prompt(M.cover.changed===0?'No prediction changed.':M.cover.changed+' predictions changed.',85,51);formula('masked',1065,634,32);});
    opacity(phase(12,14),()=>{
      const mx=x+w*.41;
      line(x+5,y+h-38,x+w-5,y+h-38,'#efeee699',2);
      line(mx,y+h*.58,mx,y+h-28,Y,3);
      line(x+8,y+h-38,mx,y+h-38,Y,4);
      txt('41% of the width',x+156,y+h-76,26,Y,'center',600);
      txt('C',x+31,y+36,29,INK,'center',600);
    });
    view(12,()=>{prompt('Which clues survive the cover?',88);txt('Mast position',923,278,33,GREY,'left');txt('41%',916,349,69,COOL,'left',600);txt('Cove-local burst ID',923,442,32,GREY,'left');txt('1',916,504,69,COOL,'left',600);
      txt('Capture log: IDs 1 to 6 within a cove',923,565,25,GREY,'left');
      txt('One camera per simulated cove',720,682,29,GREY);});
    view(13,()=>{prompt('Two training frames share this key.',86);txt('Training labels',1100,273,30,GREY);dir(1018,351,-1,COOL,84);dir(1182,351,-1,COOL,84);formula('clip',1100,481,36);txt('Prediction for frame 3',1100,560,28,GREY);});
    view(14,()=>{const q=M.alteredQuery(s.flipped);prompt('Keep the key. Turn only the sock.',84);txt('Truth',934,279,29,GREY,'left');dir(1180,278,q.truth,INK,92);
      txt('Prediction',934,400,29,GREY,'left');dir(1180,399,q.guess,COOL,92);check(1316,400,q.correct,15);
      txt('One altered test image',1098,548,26,PINK);});
  }
  function bursts(){
    const enter=unit(p,14.45,15),exit=unit(p,18.05,19);
    const signs=M.records.filter(r=>r.site===2&&r.frame===0).map(r=>r.y);
    opacity(enter*(1-exit),()=>{
      for(let j=0;j<2;j++){
        const x=380+j*675;
        txt('Visit '+(j+1),x,211,33,j?PINK:COOL);
        line(x-268,252,x+268,252,j?PINK:COOL,2);
        for(let k=0;k<3;k++){
          const id=j*3+k,xx=x+(k-1)*184;
          const [u,v]=shift([xx,352],[cell(2,id,0)[0]+60,320],exit);
          const t=j===0?1:unit(p,17.12+k*.22,17.43+k*.22);
          const width=128-68*exit;
          for(let k=0;k<4;k++)foldMark(u-width/2+k*(width/4),v-66,width/4-5,16,j===0);
          opacity(1-t,()=>txt('?',u,v+11,55,PINK));
          opacity(t,()=>dir(u,v+12,signs[id],j?PINK:COOL,90));
          txt('Burst '+(id+1),u,v+90,25,GREY);
          if(j===1){
            opacity(t,()=>check(u,v+163,signs[id]===-1,13));
          }
        }
      }
    });
    opacity(phase(15,18),()=>txt('C',720,206,41,Y,'center',600));
    view(15,()=>prompt('At C, seal every burst in the second visit.',82,42));
    view(16,()=>{prompt('A familiar mast, but no matching burst',82,43);txt('Majority at C',346,550,33,GREY);dir(539,550,-1,Y,82);txt('Guess left for all three.',1053,550,34,Y);});
    view(17,()=>{prompt('How many of the three guesses will be correct?',82,43);txt('Every visit has two bursts in its cove’s usual direction.',720,584,32,INK);txt('The model guesses left for all three.',720,633,29,Y);});
    view(18,()=>{prompt('Two of three bursts match.',82,46);formula('two',721,642,33);});
  }
  function mastLine(i){return 134+i*166;}
  function donors(){
    const t=unit(p,21.51,22),out=unit(p,24,24.49);
    opacity(t*(1-out),()=>{
      line(85,381,1351,381,RULE,3);
      for(let i=0;i<8;i++){
        const x=mastLine(i),col=i===2?Y:i>=4?COOL:PINK;
        const y=298;
        txt(coords[i],x,y-45,33,col,'center',600);
        line(x,y,x,381,col,i===2?6:4);circle(x,y,5,col);
        txt(M.mast(i)+'%',x,424,27,col);
        if(i>=4)dir(x,185,M.dominant[i],COOL,58);
      }
      const a=unit(p,22.15,22.95);
      opacity(a,()=>{
        const u=mix(mastLine(4),mastLine(2),a);
        line(mastLine(4),331,u,331,Y,3);circle(u,331,6,Y);
        dir(u,185-47*Math.sin(Math.PI*a),1,Y,61);
      });
    });
    view(22,()=>{prompt('Which training mast is nearest to C?',70,43);txt('Usual direction in training',1043,131,23,COOL);txt('Horizontal position in the picture',720,534,31,GREY);txt('If tied, choose the smaller coordinate.',720,620,26,INK);});
    view(23,()=>{prompt('C borrows the majority at E.',70,45);formula('nearest',720,547,36);txt('One rightward guess for every frame at C',720,652,31,Y);});
    view(24,()=>{prompt('At C, only two bursts point right.',70,43);
      for(let i=0;i<6;i++){const x=292+i*171,r=M.records[48+i*4];dir(x,546,r.y,INK,74);check(x,606,r.y===1,10);}
      txt('C: 2 of 6 bursts, or 8 of 24 frames',720,693,34,INK);});
  }
  function coveBars(){
    const enter=unit(p,24.47,25),leave=unit(p,26,26.59),res=M.protocols[2];
    opacity(enter*(1-leave),()=>{
      for(let i=0;i<8;i++){
        const x=mastLine(i),a=res.bySite[i];
        const growth=unit(p,24.35+.032*i,24.75+.032*i),height=310*growth;
        const y=550;
        box(x-37,y-height,74,height,'#212724');
        box(x-37,y-height*a.hits/24,74,height*a.hits/24,COOL);
        opacity(growth,()=>txt(a.hits+'/24',x,y-height*a.hits/24-31,26,INK,'center',600));
        txt(coords[i],x,591,30,i===2?Y:INK);txt('from '+coords[a.source],x,633,23,GREY);
      }
      line(720,160,720,640,RULE,2,[6,7]);
      txt('Fit E to H',385,159,30,GREY);txt('Fit A to D',1055,159,30,GREY);
    });
    view(25,()=>{prompt('Correct predictions at each held-out cove',68,42);});
    view(26,()=>{prompt('Four at each height',68,42);formula('sites',720,707,31);});
  }
  function scoreRows(){
    const bar0=393,span=800;
    const active=s.inspect;
    const move=unit(p,27.15,28);
    opacity(unit(p,27.23,27.85)*(1-unit(p,28.42,28.87)),()=>{
      const u=unit(p,28,28.75);
      const rect=shift(shift([393,208+active*150,800*M.protocols[active].accuracy,50],[94,170,617,347],move),[420,289,92,119],u);
      photo(...rect);
    });
    opacity(unit(p,26.35,27)*(1-unit(p,27.1,28)),()=>{
      for(let i=0;i<3;i++){
        const q=M.protocols[i],y=233+i*150;
        const t=unit(p,26.2+.1*i,26.77+.11*i), ww=span*q.accuracy*t;
        txt('New '+methods[i].toLowerCase(),333,y,38,INK,'right');
        box(bar0,y-25,span,50,'#232523');box(bar0,y-25,ww,50,i===2?Y:COOL);
        if(t>.95&&i!==active)opacity(1-unit(p,27,27.36),()=>txt(M.pct(q.accuracy),bar0+span+32,y,37,i===2?Y:INK,'left',600));
      }
    });
    view(27,()=>{prompt('What was new when the model was tested?',82,43);txt('Same 192 frames. Same rule. Two fresh fits per test.',720,627,29,GREY);
      txt('Each fit: 96 train, 96 score. Each side: 48 left, 48 right.',720,683,28,INK);});
    view(28,()=>{prompt('Track C, burst 1, frame 3 across the three tests.',68,40);
      const live=M.evaluate(M.protocols[active].mode),q=live.scored[query.id], name=M.names[M.stations.find(i=>M.mast(i)===q.source)];
      txt('True direction',296,574,30,GREY);dir(523,574,-1,INK,87);
      txt('Withheld unit',868,194,27,GREY,'left');txt(methods[active],868,251,47,INK,'left',600);
      txt(['Copied burst 1 at C','Majority at C','Nearest mast: '+name][active],869,332,32,COOL,'left');
      txt('Prediction',868,425,30,GREY,'left');dir(1139,425,q.prediction,COOL,83);check(1261,425,q.correct,13);
      txt('All frames',868,547,29,GREY,'left');});
    opacity(unit(p,26.86,27)*(1-unit(p,28,28.38)),()=>{
      const t=unit(p,27.51,28),q=M.protocols[active];
      txt(M.pct(q.accuracy),mix(1225,1137,t),mix(233+active*150,547,t),mix(37,43,t),active===2||t>.5?Y:INK,'left',600);
    });
  }

  function coveRow(y){
    for(let i=0;i<8;i++){
      const x=mastLine(i), color=M.dominant[i]===1?COOL:PINK;
      line(x,y+6,x,y+65,color,3);circle(x,y+4,5,color);
      dir(x,y-37,M.dominant[i],color,62);
    }
  }
  function replication(){
    const D=M.weightScores(s.copies),show=M.scoreCanShow(s);
    const unpack=unit(p,29.23,29.96)*(1-unit(p,30.04,30.42));
    opacity(unit(p,28.52,29)*(1-unit(p,30,30.47)),()=>{
      for(const g of D.groups){
        const x=mastLine(g.site),y=354,foc=s.copies>=2&&g.copies>1,edges=foc?Y:COOL;
        const count=g.copies;
        for(let j=count-1;j>=0;j--){
          const dx=3.6*j*unpack,dy=-5*j*unpack;
          box(x-52+dx,y-65+dy,104,130,j?'#1B2323':'#1A2728',j?'#698882':edges,1.8);
        }
        txt(g.hits+'/'+g.n,x,y+17,29,INK);
        if(count>1)opacity(unit(p,29.71,30)*(1-unit(p,30,30.2)),()=>{
          txt('×'+count,x,y+103,26,foc?Y:COOL);
        });
      }
    });
    view(29,()=>{
      prompt('What if we count every score sheet ten times?',82,42);
      txt('Each sheet shows the cove’s correct and total frames.',720,546,33,GREY);
      txt('Can either rate move? Do we learn about more coves?',720,638,35,INK);
    });
    view(30,()=>{
      prompt('The same eight coves',72,47);
      const x1=398,x2=1042;
      const precise=f=>(100*f).toFixed(2).replace(/\.00$/,'')+'%';
      const n=i=>i.toLocaleString('en-US');
      line(720,476,720,625,RULE,2);
      txt('Pooled rows',x1,501,38,INK,'center',600);
      txt('Equal vote per cove',x2,501,38,INK,'center',600);
      txt('One vote per scored row, including copies',x1,546,27,GREY);
      txt('Average the eight within-cove rates',x2,546,27,GREY);
      if(show){
        txt(n(D.hits)+' / '+n(D.rows)+' = '+precise(D.pooledRate),x1,609,40,s.copies>=2?Y:INK,'center',600);
        txt(precise(D.equalRate),x2,609,40,COOL,'center',600);
      }else{
        txt('?',x1,609,42,PINK,'center',600);txt('?',x2,609,42,PINK,'center',600);
      }
      if(!show)txt('Which rate moves? Predict, then reveal.',720,661,28,Y);
      else txt('No new predictions, locations or visits',720,661,27,GREY);
    });
  }
  function register(){
    const y=mix(328,220,unit(p,31,32));
    opacity(phase(31,32),()=>coveRow(y));
    view(31,()=>{prompt('Choose four coves for a balanced half.',89,46);
      txt('Each arrow is one cove’s usual direction.',720,534,33,GREY);
      txt('How many must lean each way?',720,629,39,INK);
    });
    view(32,()=>{prompt('Choose two of each. Then remove swaps.',83,44);formula('selection',720,446,38);formula('pair',720,586,40);});
  }
  function splitRow(key,base){
    for(let i=0;i<8;i++){
      const x=mastLine(i),inSet=key.includes(M.names[i]);
      foldMark(x-31,base-30,62,60,inSet);txt(M.names[i],x,base,31,inSet?G:PINK,'center',600);
      dir(x,base-70,M.dominant[i],INK,62);
    }
  }
  function routing(){
    const a=unit(p,33.52,34);
    const key=M.cases[s.set],result=M.evaluate('cove',key);
    const rising=unit(p,32.55,33),out=unit(p,34,34.47);
    opacity(rising*(1-out),()=>{
      if(a===0) {
        const lift=unit(p,33.04,33.55);
        const retire=1-unit(p,33,33.32);
        opacity(key==='ABGH'?1-a:retire,()=>splitRow('ABGH',mix(311,459,key==='ABGH'?lift:0)));
        opacity(key==='ADEH'?1-a:retire,()=>splitRow('ADEH',mix(574,459,key==='ADEH'?lift:0)));
        if(key!=='ADEH'&&key!=='ABGH')opacity((1-a)*lift,()=>splitRow(key,459));
      }
      if(a>0)splitRow(key,459);
      if(a>0)opacity(a,()=>{
        for(let i=0;i<8;i++){
          const h=result.bySite[i],x=mastLine(i),z=mastLine(h.source),d=Math.abs(z-x);
          const top=276-112*Math.min(1,d/850);
          C.save();C.strokeStyle=h.hits===16?COOL:RED;C.lineWidth=2.8;
          C.setLineDash(h.hits===16?[]:[7,6]);
          C.beginPath();C.moveTo(x-14,343);
          C.bezierCurveTo(x-14,top,z+14,top,z+14,343);C.stroke();C.restore();
          circle(x-14,343,4,INK);arrowHead(z+14,343,h.hits===16?COOL:RED);
        }
        for(let i=0;i<8;i++)check(mastLine(i),525,result.bySite[i].hits===16,11);
        const same=result.bySite.filter(r=>r.hits===16).length;
        txt(same+' of 8 borrow a matching majority',110,614,30,INK,'left');
        txt(result.hits+'/192 correct',908,614,35,Y,'left',600);
      });
    });
    view(33,()=>{prompt('Which split matches more coves to a similar majority?',72,40);
      txt('For each letter, use the nearest opposite box style. Break ties to the left.',720,143,27,GREY);
      txt('1',49,311,27,GREY);txt('2',49,574,27,GREY);});
    view(34,()=>{prompt('Half 1: '+key.split('').join(' ')+'     /     Half 2: '+coords.filter(x=>!key.includes(x)).join(' '),76,39);
      txt('ABGH: 0 matching majorities. ADEH: 8. Follow the arcs to check.',720,137,26,GREY);
      txt(M.cases.indexOf(key)+1+' of 18',1321,613,24,GREY);});
  }
  function arrowHead(x,y,c){line(x-7,y-12,x,y,c,3);line(x+7,y-12,x,y,c,3);}
  function histogram(){
    const active=M.sweeps[s.set];
    const a=unit(p,34.53,35),b=unit(p,35,36); const easeY=mix(0,66,b);
    const X=v=>150+(v-64)/64*1140;
    opacity(a*(1-unit(p,36,36.58)),()=>{
      const counts={};
      line(114,550-easeY,1325,550-easeY,RULE,3);
      for(let i=0;i<9;i++){
        const hits=64+i*8,x=X(hits);line(x,543-easeY,x,562-easeY,GREY,2);
        if(i%2===0)txt(M.pct(hits/192),x,598-easeY,28,INK);
      }
      for(let k=0;k<18;k++){
        const q=M.sweeps[k],h=q.hits,j=counts[h]||0;counts[h]=j+1;
        const height=(508-70*j-easeY);
        const enter=unit(p,34.15+.026*k,34.53+.026*k);
        const y=mix(547-easeY,height,enter);
        opacity(enter,()=>{
          circle(X(h),y,26,q===active?Y:COOL);
          if(q===active)circle(X(h),y,11,G);
        });
      }
      txt('Held-out frame accuracy',720,665-easeY,28,GREY);
    });
    view(35,()=>{
      prompt('Every balanced two-fold camera split',79,45);
      txt('One dot per partition. The ring marks '+active.sites+'.',720,157,28,INK);
      txt('All 18 partitions reuse the same eight coves.',720,711,29,GREY);
    });
    view(36,()=>{
      prompt('These are 18 ways to reuse eight coves.',77,43);
      txt('This spread is not a confidence interval.',720,686,39,Y);
    });
  }
  function shuttle(x,y,w,h){
    C.save();C.translate(x,y);
    for(let z=0;z<17;z++){
      const u=w*(z+.5)/17;
      line(u,39,u,h-32,z%2?'#374A49':'#596C69',2);
      for(let r=0;r<6;r++){
        const c=z%2===r%2?COOL:'#537772';
        line(u-w/34,h-46-r*10,u+w/34,h-46-r*10,c,6);
      }
    }
    for(let yy of [28,h-27]){
      box(0,yy-8,w,16,'#7E6650');
      line(0,yy-8,w,yy-8,'#D9B172',2);
      circle(0,yy,11,'#39342E',GREY,2);circle(w,yy,11,'#39342E',GREY,2);
    }
    const h0=h*.4;
    line(0,h0,w,h0,Y,2);C.beginPath();C.moveTo(w*.08,h0);
    C.quadraticCurveTo(w*.43,h0-34,w*.79,h0);
    C.quadraticCurveTo(w*.43,h0+34,w*.08,h0);C.closePath();C.fillStyle=Y;C.fill();
    box(w*.32,h0-6,w*.22,12,'#563E22');C.restore();
  }
  function loomGrid(){
    const before=Math.floor(p);
    const pick=q=>q<=37?-1:q>=43?2:q%2===0?s['loom'+(1+(q-38)/2)]:(q-39)/2;
    const entered=unit(p,36.48,37),exit=unit(p,43,43.58);
    opacity(entered*(1-exit),()=>{
      const zoom=unit(p,37,38),x=mix(595,391,zoom),dx=mix(175,222,zoom),w=mix(153,190,zoom);
      opacity(1-zoom,()=>shuttle(95,254,271,279));
      if(p>=37.1)opacity(zoom,()=>legend(436,618,true));
      for(let c=0;c<4;c++)txt('Week '+(c+1),x+dx*c+w/2,205,27,GREY);
      for(let r=0;r<3;r++){
        const y=246+r*111;
        txt('Loom '+coords[r],x-35,y+45,29,INK,'right');
        for(let c=0;c<4;c++){
          const u=x+c*dx,v0=M.loom(r,c,pick(before)),v1=M.loom(r,c,pick(before+1));
          const mixIn=unit(p,before+.08+.075*c,before+.7+.075*c);
          const paintTile=v=>{
            if(v==='train'||v==='score')foldMark(u,y,w,88,v==='train');
            else box(u,y,w,88,v==='unused'?'#161616':'#222728',v==='unused'?RULE:'#516160',2);
            if(v==='unused'){line(u+9,y+78,u+w-9,y+10,GREY,2);return;}
            const color=v==='train'?'#0B3935':v==='score'?PINK:COOL;
          C.beginPath();for(let t=0;t<=90;t++){
            const s0=t/90,a=18*Math.sin(s0*40+r+c*8)+7*Math.sin(s0*82+c*16);
            const yy=y+44+a*Math.sin(s0*Math.PI);
            if(t===0)C.moveTo(u+10,yy);else C.lineTo(u+10+s0*(w-20),yy);
          }C.strokeStyle=color;C.lineWidth=2.5;C.stroke();
          };
          if(v0===v1)paintTile(v0);
          else{opacity(1-mixIn,()=>paintTile(v0));opacity(mixIn,()=>paintTile(v1));}
        }
      }
    });
    view(37,()=>{prompt('One vibration record per loom each week',83,44);txt('The task: classify a fault from a reading.',735,664,32,INK);});
    view(38,()=>{prompt('Classify faults on an unfamiliar loom C.',68,42);
      txt('All four weeks of operating conditions are in scope.',720,132,30,INK);
      txt('Which cut tests that promise?',720,663,31,INK);});
    view(39,()=>{prompt('Train on A and B. Test every week on C.',84,43);txt('8 train, 4 score',720,697,29,COOL);});
    view(40,()=>{prompt('Classify week 4 on all three familiar looms.',68,42);txt('Training stops after week 3. Which cut respects the clock?',720,132,31,INK);});
    view(41,()=>{prompt('Week 4 must stay in the future.',84,44);txt('9 train, 3 score',720,697,29,COOL);});
    view(42,()=>{prompt('Week 4, on an unseen loom C',68,45);txt('Which cells can we train on by the end of week 3?',720,132,32,INK);});
    view(43,()=>{prompt('A new machine and a later week',79,44);txt('6 train, 1 score, 5 unused',720,697,31,Y);});
  }
  function close(){
    const t=unit(p,43.31,44),e=unit(p,44,45);
    const rect=shift([338,146,765,430.31],[70,175,648,364.5],e);
    opacity(t*(1-unit(p,45.23,45.62)),()=>photo(...rect));
    view(44,()=>{prompt('For a ninth cove, which unit should we hold out?',76,42);txt('Use the eight simulated coves to design the test.',720,631,28,GREY);});
    view(45,()=>{txt('Hold out whole coves.',775,211,44,Y,'left',600,603);
      txt('50% on the first split',775,321,39,INK,'left');
      txt('33.3% to 66.7% across all 18',775,391,33,INK,'left');
      txt('Four coves trained each fit.',775,470,29,GREY,'left');
      txt('We have not tested a ninth cove.',722,664,39,INK);});
  }
  function bridges(){
    if(p>20.5&&p<21)opacity(unit(p,20.51,21),()=>{
      prompt('At C, which match can the model still find?',64,42);
      legend(1050,664);box(180,297,1039,49,null,Y,2);
    });
    // The eight entries in the contact sheet become the mast ruler, then bars.
    if(p>21&&p<22){
      const t=unit(p,21,22);
      for(let i=0;i<8;i++)opacity(unit(p,21.27,21.49)*(1-unit(p,21.72,22)),()=>{
        circle(mix(119,mastLine(i),t),mix(211.5+i*55,298,t),7,i===2?Y:i<4?PINK:COOL);
      });
    }
    if(p>24&&p<25){
      const t=unit(p,24,25);
      for(let i=0;i<8;i++)opacity(unit(p,24,24.31)*(1-unit(p,24.6,25)),()=>{
        const y=mix(381,550,t),h=83*(1-t)+310*t*M.protocols[2].bySite[i].hits/24;
        box(mastLine(i)-mix(2,37,t),y-h,2*mix(2,37,t),h,COOL);
      });
    }
    if(p>26&&p<27){
      const t=unit(p,26.13,26.88);let off=393;
      opacity(unit(p,26,26.38)*(1-unit(p,26.72,27)),()=>{
        for(let i=0;i<8;i++){
          const a=M.protocols[2].bySite[i],width=800*a.hits/192,height=310*a.hits/24;
          const rect=shift([mastLine(i)-37,550-height,74,height],[off,508,width-.5,50],t);
          box(...rect,t<.5?COOL:Y);off+=width;
        }
      });
    }
    if(p>=28&&p<=33){
      const t=unit(p,30.13,31),u=unit(p,31,32),v=unit(p,32.05,33);
      for(let i=0;i<8;i++)opacity(unit(p,28.65,29)*(1-unit(p,32.26,32.56)),()=>{
        txt(coords[i],mastLine(i),mix(mix(323,423,t)-108*u,311,v),29,t<.45?Y:INK,'center',600);
      });
    }
    if(p>32&&p<33){
      const t=unit(p,32,33);
      for(let i=0;i<8;i++)opacity(unit(p,32.05,32.4)*(1-unit(p,32.65,33)),()=>{
        const x=mastLine(i),y=mix(183,241,t);
        dir(x,y,M.dominant[i],INK,62);
        opacity(unit(p,32.44,32.95),()=>dir(x,mix(241,504,unit(p,32.37,32.96)),M.dominant[i],INK,62));
      });
    }
    if(p>34&&p<35){
      const active=M.sweeps[s.set],t=unit(p,34,35);
      const tier=M.sweeps.slice(0,s.set).filter(item=>item.hits===active.hits).length;
      const x=mix(1219,150+(active.hits-64)/64*1140,t),y=mix(614,508-70*tier,t);
      opacity(unit(p,34.09,34.39)*(1-unit(p,34.83,35)),()=>{
        circle(x,y,26,Y);circle(x,y,11,G);
      });
    }
    if(p>36&&p<37) {
      const t=unit(p,36,37);
      opacity(unit(p,36,36.35)*(1-unit(p,36.63,37)),()=>{
        const x=mix(114,95,t),y=mix(484,365.6,t);
        line(x,y,mix(1325,366,t),y,Y,3);
      });
    }
  }
  function draw(position,state=M.initials()){
    p=Math.max(1,Math.min(46,position));s=state; words=[];math=[];track=null;
    C.save();C.globalAlpha=1;C.lineJoin='round';C.lineCap='round';box(0,0,W,H,G);
    if(p<=5)coast();
    if(p>=4&&p<11.38)opacity(1-unit(p,11,11.38),()=>contact('frame'));
    if(p>=9&&p<=15)maskAndTrace();
    if(p>=14&&p<=19)bursts();
    if(p>=18&&p<21)contact('visit');
    if(p>=21&&p<22)contact('cove');
    if(p>=21&&p<25)donors();
    if(p>=24&&p<27)coveBars();
    if(p>=26&&p<29)scoreRows();
    if(p>=28&&p<31)replication();
    if(p>=30&&p<33)register();
    if(p>=32&&p<35)routing();
    if(p>=34&&p<37)histogram();
    if(p>=36&&p<44)loomGrid();
    if(p>=43&&p<46)close();
    bridges();C.restore();return {words,math,track};
  }
  return {draw,tex};
}
return make;
});
