(function(root,factory){
 const a=factory(typeof module!=='undefined'&&module.exports?require('./model.js'):root.Reel);
 if(typeof module!=='undefined'&&module.exports)module.exports=a;else root.Paper=a;
})(typeof window==='undefined'?globalThis:window,R=>{
 'use strict';
 const C={bg:'#111111',ink:'#f2f0e9',muted:'#bdbbb5',rule:'#494946',soft:'#292a2a',deep:'#1b3734',gold:'#ffd54a',teal:'#86d8ca',pink:'#efabc8',red:'#ff937f',sky:'#a8c6f1',paper:'#efddbb'};
 const pi=Math.PI, TAU=2*pi;
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
 function stroke(g,points,color,width=2,dash=[],closed=false,fill){
   g.beginPath();for(const [i,[x,y]]of points.entries())i?g.lineTo(x,y):g.moveTo(x,y);if(closed)g.closePath();
   if(fill){g.fillStyle=fill;g.fill()}
   if(color){g.lineWidth=width;g.strokeStyle=color;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 }
 function box(g,x,y,w,h,fill,line,r=0,weight=2){
   g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=weight;g.stroke()}
 }
 function circle(g,x,y,r,fill,line,width=2){g.beginPath();g.arc(x,y,r,0,TAU);if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke()}}
 function label(g,v,x,y,size,col=C.ink,align='left',weight=400,max=1550) {
   g.font=weight+' '+size+'px "Fira Sans", sans-serif';
   g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;
   g.fillText(String(v),x,y,max);
 }
 function local(g,x,y,scale,rot,fn) {g.save();g.translate(x,y);g.rotate(rot);g.scale(scale,scale);fn();g.restore()}
 function mark(g,k,x,y,r,c){
  local(g,x,y,r/50,0,()=>{
    if(k==='M'){
      g.beginPath();g.arc(-4,0,39,-1.08,1.02,true);g.bezierCurveTo(-25,29,-31,-23,-4+39*Math.cos(-1.08),-34);g.closePath();g.fillStyle=c;g.fill();
      stroke(g,[[24,-26],[29,-12],[41,-7],[29,-2],[24,12],[19,-2],[7,-7],[19,-12]],null,0,[],true,c);
    }else if(k==='R'){
      for(let i=0;i<3;i++){
        const yy=i*22-23;g.beginPath();g.moveTo(-42,yy);
        g.bezierCurveTo(-13,yy+29,9,yy-28,42,yy);g.lineWidth=8;g.strokeStyle=c;g.stroke();
      }
    }else if(k==='P'){
      stroke(g,[[-46,30],[-12,-34],[7,1],[20,-22],[46,30],[-46,30]],c,7,[],true);
      stroke(g,[[-26,-8],[-14,-2],[-4,-12]],c,5);
    }else if(k==='K'){
      stroke(g,[[-3,-43],[30,-17],[0,19],[-29,-17]],c,6,[],true);
      stroke(g,[[-27,-17],[28,-17]],c,4);stroke(g,[[-3,-42],[0,19]],c,4);
      g.beginPath();g.moveTo(0,19);g.bezierCurveTo(-24,29,18,34,-11,44);g.strokeStyle=c;g.lineWidth=5;g.stroke();
    }else{
      stroke(g,[[-40,-9],[-32,25],[34,25],[42,-9]],c,7);stroke(g,[[-20,-18],[20,-18]],c,7)
    }
  });
 }
 function grain(g,n,w,h,seed){
  let z=seed;const rand=()=>((z=(Math.imul(1664525,z)+1013904223)>>>0)/4294967296);
  for(let i=0;i<n;i++){const x=w*rand(),y=h*rand();g.fillStyle=rand()>.45?'rgba(255,248,221,.15)':'rgba(49,30,13,.15)';g.fillRect(x,y,rand()*3+.4,rand()*2+.3)}
 }
 function miniature(g,k){
   g.save();g.beginPath();g.rect(-96,-56,192,112);g.clip();
   const grad=g.createLinearGradient(0,-55,0,55);
   const hues={M:['#152237','#48738a','#709d9f'],K:['#175978','#68b7c0','#fabf75'],P:['#3f334c','#957089','#ebac80'],R:['#3ba0a6','#235a76','#142132']}[k];
   [0,.52,1].forEach((x,i)=>grad.addColorStop(x,hues[i]));g.fillStyle=grad;g.fillRect(-96,-56,192,112);
   if(k==='M'||k==='P'){
     for(let i=0;i<31;i++)circle(g,(i*57.1%183)-91,((i*19.3)%55)-52,i%7===0?1.5:.65,'#feffe9');
     circle(g,38,-20,k==='M'?25:14,'#f5eccd');
     if(k==='M'){for(let i=0;i<9;i++)circle(g,22+i*3.6,-19+Math.sin(i*7)*12,2+(i%3),'#d3c5a7')}
     for(let i=0;i<3;i++){
       const v=i*14;
       stroke(g,[[-100,59],[-100,15+v],[-69+10*i,-4+v],[-34,17+v],[-13+15*i,-23+v],[39,20+v],[69,-5+v],[101,15+v],[101,59]],null,0,[],true,['#355268','#293e51','#142736'][i]);
       if(!i)stroke(g,[[-26,-3],[-13,-23],[4,-9],[-9,-12],[-13,-7],[-18,-11]],null,0,[],true,'#b9dcda')
     }
   }else if(k==='K'){
     for(let i=0;i<5;i++)stroke(g,[[-100,43+6*i],[-25,23+8*i],[35,28+7*i],[102,35+5*i],[102,60],[-100,60]],null,0,[],true,['#727e6d','#668780','#32687a','#244451','#172e38'][i]);
     stroke(g,[[-55,42],[9,-8],[31,-27]],'#f2ead9',1.3);
     stroke(g,[[25,-47],[53,-33],[37,2],[9,-18]],'#fff3ac',2,[],true,'#f0a93a');
     stroke(g,[[25,-47],[37,2],[9,-18]],null,0,[],true,'#fdde76');
     stroke(g,[[37,2],[31,13],[43,19],[53,16],[65,18]],'#ffd779',2.5);
   }else{
     for(let i=0;i<7;i++)stroke(g,[[-96+i*36,-57],[-77+i*36,-57],[-20+i*33,50]],null,0,[],true,'rgba(175,243,223,.09)');
     for(let i=0;i<7;i++){const x=-49+19*i,y=-13+Math.sin(i*1.9)*17;
       g.beginPath();g.ellipse(x,y,10,4,-.15,0,TAU);g.fillStyle='#f4c980';g.fill();
       stroke(g,[[x-7,y],[x-15,y-3],[x-14,y+6]],null,0,[],true,'#ffc77c');
     }
     for(let i=0;i<21;i++)stroke(g,[[-100+i*10,57],[-94+i*10,40],[-99+i*10,32+Math.sin(i*5)*12]],i%2?'#d3918e':'#4a9f9e',4);
   }
   g.translate(-96,-56);grain(g,260,192,112,k.charCodeAt(0));g.restore();
 }
 function cinema(g){
   const glow=g.createRadialGradient(1110,433,60,1110,433,651);glow.addColorStop(0,'#4d3420');glow.addColorStop(.5,'#27221e');glow.addColorStop(1,'rgba(18,18,18,0)');g.fillStyle=glow;g.fillRect(442,0,1158,900);
   for(let i=-2;i<6;i++)local(g,703+i*186,190+100*Math.sin(i*.73),1,.39*Math.cos(i*.73),()=>{
       box(g,-108,-86,216,172,'#212123','#5c554c',1);
       miniature(g,'PKMR'[(i+4)%4]);
       for(let j=0;j<10;j++)for(const y of [-78,65])box(g,-98+20.7*j,y,10,13,'#938b79',null,2);
   });
   for(let i=0;i<5;i++)local(g,701+i*208,782-60*Math.cos(i*.89),1,.23*Math.sin(i*.89),()=>{
     box(g,-110,-84,220,168,'#202126','#464748',2);miniature(g,'RMKPM'[i]);
     for(let j=0;j<10;j++)for(const y of [-78,65])box(g,-98+20.7*j,y,10,13,'#686659',null,2);
   });
   const shade=g.createLinearGradient(250,0,850,0);shade.addColorStop(0,C.bg);shade.addColorStop(.55,'rgba(17,17,17,.99)');shade.addColorStop(1,'rgba(17,17,17,0)');
   g.fillStyle=shade;g.fillRect(0,0,860,900);
   for(let i=0;i<5;i++)local(g,1070+i*17,494+16*i,1,(i-2)*.09,()=>{
     g.shadowColor='#070808aa';g.shadowBlur=18;g.shadowOffsetY=9;
     box(g,-310,-114,620,228,['#639496','#ccd6c5','#daa183','#a0a1a6','#87bdba'][i],null,10);
     g.shadowBlur=0;g.shadowOffsetY=0;box(g,-295,-98,590,196,null,'#3e453f',5,4);
     stroke(g,[[214,-91],[214,91]],'#2c4346',2,[5,4]);mark(g,'KRPMP'[i],251,0,27,'#1a2c30')
   });
 }
 const perforate=(g,w,h,r)=>{
   const X=w/2,Y=h/2;g.beginPath();g.moveTo(-X+r,-Y);g.lineTo(X-r,-Y);g.quadraticCurveTo(X,-Y,X,-Y+r);g.lineTo(X,-r);g.arc(X,0,r,-pi/2,pi/2,true);g.lineTo(X,Y-r);g.quadraticCurveTo(X,Y,X-r,Y);g.lineTo(-X+r,Y);g.quadraticCurveTo(-X,Y,-X,Y-r);g.lineTo(-X,r);g.arc(-X,0,r,pi/2,-pi/2,true);g.lineTo(-X,-Y+r);g.quadraticCurveTo(-X,-Y,-X+r,-Y);g.closePath();
 };
 function ticket(g,o){
   const {w,h,card,serial,gold,paper,focus,texture}=o;
   const ink='#24201c';
   const r=Math.min(h*.125,w*.1), base=gold?C.gold:paper?C.paper:o.color||C.teal;
   g.save();
   if(w>170){g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=h*.14;g.shadowOffsetY=h*.05}
   perforate(g,w,h,r);g.fillStyle=base;g.fill();g.restore();
   if(focus){perforate(g,w+12,h+12,r+2);g.strokeStyle=C.gold;g.lineWidth=3;g.stroke()}
   const tiny=clamp((170-w)/76);
   if(tiny>0){
     g.save();g.globalAlpha*=tiny;label(g,String(serial),0,2,Math.min(h*.61,w*.46),ink,'center',600);g.restore();
   }
   if(tiny>=1)return;
   g.save();g.globalAlpha*=1-tiny;g.scale(w/576,h/206);
   box(g,-267,-90,534,180,null,ink,4,2.6);box(g,-261,-84,522,168,null,ink,2,1.2);
   stroke(g,[[175,-82],[175,82]],ink,2.4,[4,5]);
   if(texture>0){
     g.save();g.globalAlpha*=texture;g.translate(-252,-78);grain(g,2150,505,155,93079);g.restore();
     g.save();g.globalAlpha*=.26*texture;
     for(let f=-5;f<=5;f++)for(let s of [-1,1])stroke(g,Array.from({length:210},(_,i)=>[i*1.95-244, s*(69+f+Math.sin(i*.18+f*.41)*5)]),ink,1.1);
     g.restore();
   }
   const xs=card.length===1?[-44]:card.length===2?[-148,61]:[-184,-43,96];
   [...card].forEach((k,j)=>{
     const x=xs[j];
     mark(g,k,x,0,card.length===3?49:60,ink);
     if(j) {
       const mid=(x+xs[j-1])/2;
       stroke(g,[[mid-13,0],[mid+12,0]],ink,3);stroke(g,[[mid+4,-8],[mid+13,0],[mid+4,8]],ink,3)
     }
   });
   if(o.cover){
     for(let j=0;j<27;j++)box(g,190+2.2*j,-51,j%3?1.8:.7,70-(j%5)*3,ink);
     for(let i=-2;i<=2;i++)circle(g,219+i*10,45,2.3,ink)
   }else{
     label(g,serial,216,3,44,ink,'center',600,67);
   }
   g.restore();
 }
 function draw(g,o){
  const {kind,w,h,color}=o;
  g.save();g.translate(o.x,o.y);g.rotate(o.rot||0);g.globalAlpha*=o.alpha??1;
  switch(kind){
  case 'titleArt':cinema(g);break;
  case 'ticket':ticket(g,o);break;
  case 'text':label(g,o.text,0,0,o.size,color,o.align,o.weight,o.max);break;
  case 'icon':mark(g,o.film,0,0,w/2,color);break;
  case 'line':stroke(g,[[0,0],[w,h]],color,o.weight,o.dash||[]);break;
  case 'box':box(g,-w/2,-h/2,w,h,o.fill,o.line,o.radius||0,o.weight);break;
  case 'dot':circle(g,0,0,w/2,o.fill,o.line,o.weight);break;
  case 'cross':
    stroke(g,[[-w*.45,h*.37],[w*.45,-h*.37]],color,o.weight);break;
  case 'arrow':{
    const len=Math.hypot(w,h);g.rotate(Math.atan2(h,w));stroke(g,[[0,0],[len,0]],color,o.weight||4,o.dash||[]);
    stroke(g,[[len-11,-9],[len,0],[len-11,9]],color,o.weight||4);break;}
  case 'button':{
    const fill=o.picked?C.gold:C.bg;
    box(g,-w*.5,-h*.5,w,h,fill,o.picked?C.gold:'#888b89',h*.17,2.4);
    if(o.num)label(g,o.num,-w*.5+19,2,24,o.picked?C.bg:C.muted,'center',400);
    label(g,o.label,o.num?10:0,2,o.size||32,o.picked?C.bg:C.ink,'center',o.picked?600:400,w-(o.num?57:26));break;}
  case 'slider': break; // Visual range track is native HTML; the deck draws no second rail.
  }
  g.restore();
 }
 function composeFrame(A,B,p) {
   if(p<=0)return A;
   if(p>=1)return B;
   const t=ease(p),out=[];
   const ordered=new Set([...A.keys(),...B.keys()]);
   for(const id of ordered){
     const a=A.get(id),b=B.get(id);
     if(a&&b&&a.kind===b.kind){
       const fields=['x','y','w','h','alpha','rot','texture','size','z','max'];
       const attr=Object.fromEntries(fields.filter(k=>typeof a[k]==='number'&&typeof b[k]==='number').map(k=>[k,lerp(a[k],b[k],t)]));
       if(a.kind==='ticket'&&Math.abs(b.y-a.y)>40){
         const previous=A.has('lane-iM')||A.has('profile-n0'),next=B.has('lane-iM')||B.has('profile-n0');
         if(previous&&next&&a.w<100&&b.w<100&&Math.abs(b.x-a.x)>60){
           // Slide along the now-vacated row, then turn into the free column. Reversal traces the same path.
           const right=b.x>a.x;
           attr.x=lerp(a.x,b.x,ease(right?p/.56:(p-.44)/.56));
           attr.y=lerp(a.y,b.y,ease(right?(p-.44)/.56:p/.56));
         }else if((a.w>220&&b.w<100)||(b.w>220&&a.w<100)){
           const smallDest=a.w>b.w;
           const blend=ease(smallDest?p/.54:(p-.46)/.54);
           attr.w=lerp(a.w,b.w,blend);attr.h=lerp(a.h,b.h,blend);
           if(id[0]==='d'){
             attr.x=lerp(a.x,b.x,ease(smallDest?p/.77:(p-.23)/.77));
             attr.y=lerp(a.y,b.y,ease(smallDest?(p-.34)/.66:p/.66));
           }
         }else if(a.w<100&&b.w<100){
           const factor=1-.23*Math.sin(Math.PI*t);
           attr.w*=factor;attr.h*=factor;
         }
       }
       const keyChange=['text','tex','label','card','serial','picked','value','film','align','dashKey','color','fill','line'].some(k=>a[k]!==b[k]);
       if(a.kind==='dot'&&id.startsWith('chip')&&a.fill!==b.fill){
         attr.fill='#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.fill.slice(i,i+2),16),parseInt(b.fill.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
       }
       if(keyChange&&a.kind!=='ticket'&&!(a.kind==='dot'&&id.startsWith('chip'))){
         const tally=id.startsWith('lane-v')||id.startsWith('weight')||id==='joint';
         const gone=tally ? .18 : .48,arrive=tally ? .83 : .52;
         if(p<gone)out.push({...a,...attr,alpha:a.alpha*(1-ease(p/gone))});
         if(p>arrive)out.push({...b,...attr,alpha:b.alpha*ease((p-arrive)/(1-arrive))});
       }else out.push({...((p<.49)?a:b),...attr});
     }else{
       if(a&&p<.48)out.push({...a,alpha:a.alpha*(1-ease(p/.48))});
       if(b&&p>.52)out.push({...b,alpha:b.alpha*ease((p-.52)/.48)});
     }
   }
   return new Map(out.map(o=>[o.id,o]));
 }
 function paint(ctx,map){
   ctx.fillStyle=C.bg;ctx.fillRect(0,0,1600,900);ctx.lineCap='round';ctx.lineJoin='round';
   const sorted=[...map.values()].sort((a,b)=>a.z-b.z);
   for(const item of sorted)if(item.alpha>.0001)draw(ctx,item);
   return sorted;
 }
 return {C,ease,lerp,clamp,composeFrame,paint};
});
