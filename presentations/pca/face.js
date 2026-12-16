'use strict';
(()=>{
  const {h}=TALK,{art,energyChart}=TALK.shared;
  const {write,ink,pink,gold,red,ramp,mix,paint,frame}=art;
  const chart=energyChart();
  let original;
  function testImage(){
    if(!original)original=art.gray(192,i=>IMG.Y[(32+Math.floor(i/192))*512+128+i%192]);
    return original;
  }
  const base={...chart.base,lift:0,compare:0,residual:0};
  const common={
    canvas:true,continuous:'holdout',base,sources:[...chart.sources,['PCA solver and inverse projection\nSymmetric eigensystem and snapshot method','math.js']],
    controls:[{key:'k',label:'Detail terms',x:958,y:762,min:0,max:63,b:2}],
    html:()=>h.at(86,138,
      '<div class="trace">Pixel basis</div>'+
      h.tex(String.raw`x=\sum_{i=1}^{64}\textcolor{#ffd54a}{x_i}\,e_i`)+
      '<div class="trace">Tile average and learned patterns</div>'+
      h.tex(String.raw`\hat x=\bar x\,\mathbf 1+\mu+\sum_{j=1}^k \textcolor{#ef9fca}{a_j}\,v_j`)+
      h.tex(String.raw`\textcolor{#ef9fca}{a_j}=v_j^\top(x-\bar x\,\mathbf1-\mu)`,{cls:'sm'}),
      {id:'inverse',w:700,style:'opacity:0'}),
    draw(c){
      const {g,q,p}=c;
      const u=p.lift,t=p.compare,r=p.residual;
      q('#inverse').style.opacity=ramp(u,.74,1)*(1-ramp(t,0,.26));
      if(u<1)paint(g,1-ramp(u,.18,.7),()=>chart.draw(c));
      if(!u)return;
      const k=Math.round(p.k),out=Experiments.fit().reconstruct(k);
      const w0=557*192/512,y0=137+557/16,x0=939+557/4;
      const v=ramp(u,.16,.91),size=mix(w0,602,v),left=mix(x0,907,v),top=mix(y0,137,v);
      g.imageSmoothingEnabled=false;
      const face=testImage(),twin=ramp(t,.20,1);
      paint(g,ramp(u,0,.19),()=>{
        g.drawImage(face,left,top,size,size);
        paint(g,1-ramp(u,.58,1),()=>frame(g,left,top,size,gold,3));
      });
      paint(g,ramp(u,.8,1),()=>write(g,'Original',left,84,34,ink,'left'));
      if(twin){
        const x=mix(907,91,twin);
        g.save();g.beginPath();g.rect(0,0,881,900);g.clip();
        g.drawImage(out.image,x,137,602,602);
        if(r>0){
          const split=x+602*r;
          g.beginPath();g.rect(x,137,602*r,602);g.clip();
          g.drawImage(out.error,x,137,602,602);
          g.fillStyle=gold;g.globalAlpha=Math.sin(Math.PI*r);
          g.fillRect(split-4,137,4,602);
        }
        g.restore();
        paint(g,ramp(t,.66,1)*(1-ramp(r,0,.24)),()=>write(g,'PCA with '+k+' detail terms',91,84,34,pink,'left'));
        paint(g,ramp(r,.55,1),()=>write(g,'Absolute error × 5',91,84,34,red,'left'));
        paint(g,ramp(t,.72,1),()=>{
          write(g,'RMS error',91,786,28,ink,'left');
          write(g,out.rms.toFixed(2)+' luma levels',693,786,34,gold,'right',600);
        });
      }
    }
  };
TALK.add({
  title:'How many patterns carry the detail?',...common,
  beats:[
    {},
    {trace:1,k:5,dur:1950},
    {demo:{key:'k',seq:[5,63,5],round:true,dur:4800}}
  ]});

  TALK.add({...common,title:'Can five directions draw a new face?',base:{...base,k:5,trace:1,lift:1},
    beats:[
      {dur:2100},
      {compare:1,dur:1630},
      {residual:1,dur:1300},
      {demo:{key:'k',seq:[5,5,0,0,63,63,5],dur:8250,round:true}}
    ]});
  TALK.module('What survives projection?');
})();
