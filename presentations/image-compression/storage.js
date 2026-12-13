'use strict';
// Fictional storage-only model. A server is rented as a whole, in decimal TB.
const StorageDemo=(()=>{
  const {h}=TALK;
  const daily=10_000_000, retention=30, capacity=10e12, price=240;
  const format=n=>n.toLocaleString('en-US');
  function bill(bytes,days=retention){
    const tb=bytes*daily*days/1e12,servers=Math.ceil(bytes*daily*days/capacity);
    return {tb,servers,cost:servers*price};
  }

  // Teaching format: 512 square RGB, known k. Share one set of luma directions
  // across channels. Store the mean pattern and k basis vectors once per image.
  // Pack tile averages as unsigned bytes and signed weights in twelve bits.
  const copies=new Map();
  function encode(k){
    if(copies.has(k))return copies.get(k);
    const {basis,mu}=Experiments.fit();
    const tableBytes=(k+1)*64*2;
    const data=new Uint8Array(tableBytes+4096*3*(8+12*k)/8);
    const view=new DataView(data.buffer);
    for(let j=0;j<=k;j++)for(let i=0;i<64;i++){
      const value=j?basis[j-1].v[i]*32767:mu[i]*128;
      view.setInt16(2*(64*j+i),Math.round(value));
    }
    let cursor=tableBytes*8;
    function write(v,n){
      for(let b=n-1;b>=0;b--,cursor++)
        data[cursor>>3]|=((v>>b)&1)<<(7-(cursor&7));
    }
    const rgb=IMG.rgba,z=new Float64Array(64);
    for(let block=0;block<4096;block++)for(let ch=0;ch<3;ch++){
      const start=((block>>6)*4096+(block&63)*8)*4+ch;
      let sum=0;
      for(let i=0;i<64;i++)sum+=z[i]=rgb[start+4*((i>>3)*512+(i&7))];
      write(Math.round(sum/64),8);
      for(let i=0;i<64;i++)z[i]-=sum/64+mu[i];
      for(let j=0;j<k;j++){
        let w=0;
        for(let i=0;i<64;i++)w+=z[i]*basis[j].v[i];
        write(Math.round(w),12);
      }
    }
    if(cursor!==data.length*8)throw Error('Unexpected PCA payload length');
    const image=decode(data,k);
    const result={image,bytes:data.length,tableBytes};
    copies.set(k,result);return result;
  }
  function decode(data,k){
    const view=new DataView(data.buffer);
    const patterns=Array.from({length:k+1},(_,j)=>Float64Array.from({length:64},(_,i)=>
      view.getInt16(2*(64*j+i))/(j?32767:128)));
    let cursor=(k+1)*64*16;
    function read(n){
      let v=0;
      for(let i=0;i<n;i++,cursor++)v=(v<<1)|((data[cursor>>3]>>(7-(cursor&7)))&1);
      return v;
    }
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const ctx=canvas.getContext('2d'),im=ctx.createImageData(512,512),z=new Float64Array(64);
    for(let block=0;block<4096;block++)for(let ch=0;ch<3;ch++){
      const mean=read(8),start=((block>>6)*4096+(block&63)*8)*4;
      for(let i=0;i<64;i++)z[i]=mean+patterns[0][i];
      for(let j=1;j<=k;j++){
        const w=(read(12)<<20)>>20;
        for(let i=0;i<64;i++)z[i]+=w*patterns[j][i];
      }
      for(let i=0;i<64;i++){
        const offset=start+4*((i>>3)*512+(i&7));
        im.data[offset+ch]=z[i];im.data[offset+3]=255;
      }
    }
    ctx.putImageData(im,0,0);return canvas;
  }

  const sources=[['NASA astronaut portrait via scikit-image','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut']];
  function rack(g,tb){
    const units=tb/10;
    for(let i=0;i<24;i++){
      const x=80+Math.floor(i/8)*242,y=246+(i%8)*60;
      const f=Math.max(0,Math.min(1,units-i));
      g.fillStyle=f?'#303b3c':'#1c2021';g.fillRect(x,y,222,49);
      g.fillStyle=f?'#86d8ca':'#353839';g.fillRect(x+13,y+19,10,10);
      g.fillStyle='#151819';g.fillRect(x+36,y+15,170,19);
      g.fillStyle='#86d8ca';g.fillRect(x+36,y+15,170*f,19);
      g.fillStyle='#303b3c';
      for(let j=1;j<10;j++)g.fillRect(x+36+17*j,y+15,2,19);
    }
  }
  function servers(after){
    const raw=bill(IMG.A.rawBytes);
    TALK.add({
      title:after?'The storage bill after PCA':'What does the messaging service pay?',minutes:2,canvas:true,
      base:{days:after?30:1,change:0,k:5},
      beats:after?[
        {},
        {change:1,dur:1700},
        {demo:{key:'k',seq:[5,0,12,5],dur:3750,round:true}}
      ]:[
        {},
        {days:30,dur:1750},
        {}
      ],
      ...(after?{controls:[{key:'k',label:'PCA patterns',min:0,max:12,x:853,y:786,b:2}]}:{}),
      sources,
      html:()=>h.at(80,76,'<div class="axis">Fictional messaging service · storage only</div><div class="big">10 million photos a day</div>')+
        h.at(80,758,'<div class="axis">10 TB per server　·　$240 per server per month</div>')+
        h.at(854,76,'<div id="kind" class="axis"></div><div class="big" id="size"></div>')+
        h.at(854,245,'<div class="axis" id="volume"></div><div class="metric" id="machines"></div>')+
        h.at(854,467,'<div class="axis">Monthly server rental</div><div class="metric acc" id="rent"></div>',{b:after?0:2})+
        (after?h.at(854,646,'<div id="savings" class="trace teal"></div><div class="axis">Compared with raw RGB storage</div>',{b:1}):''),
      draw({g,p,q}){
        const k=Math.round(p.k||0),days=Math.round(p.days);
        const bytes=after?encode(k).bytes:IMG.A.rawBytes;
        const total=bill((1-p.change)*IMG.A.rawBytes+p.change*bytes,days);
        rack(g,total.tb);
        // Keep the receiver’s crop registered beside the cost of storing this version.
        g.save();g.imageSmoothingQuality='high';
        g.drawImage(IMG.src,160,64,128,128,1288,291,236,236);
        if(after&&p.change>0){
          g.globalAlpha=p.change;
          g.drawImage(encode(k).image,160,64,128,128,1288,291,236,236);
        }
        g.restore();
        const moving=p.change>0&&p.change<1;
        q('#kind').textContent=p.change?'PCA · '+k+' patterns per channel':'Raw RGB · 512 × 512 pixels';
        q('#size').textContent=moving?Math.round(100*p.change)+'% converted':format(p.change?bytes:IMG.A.rawBytes)+' bytes per photo';
        q('#volume').textContent=days+(days===1?' day':' days')+' retained　·　'+total.tb.toFixed(2)+' TB';
        q('#machines').textContent=total.servers+(total.servers===1?' server':' servers');
        q('#rent').textContent='$'+format(total.cost);
        if(after)q('#savings').textContent='$'+format(raw.cost-total.cost)+' saved each month · '+(100*(1-total.cost/raw.cost)).toFixed(1)+'%';
      }
    });
  }
  // Prepare one setting per idle interval so the quality sweep can reuse
  // decoded frames. Each direct jump can still compute its own frame.
  let preparing=false;
  function prepare(){
    if(preparing||!window.requestIdleCallback)return;
    preparing=true;
    const todo=[5,4,3,2,1,0,6,7,8,9,10,11,12];
    function next(){
      encode(todo.shift());
      if(todo.length)requestIdleCallback(next);
    }
    requestIdleCallback(next);
  }
  function revisit(){
    TALK.add({
      title:'Packing five PCA patterns into a colour photo',minutes:2,canvas:true,
      base:{mix:0},
      beats:[
        {},
        {mix:1,dur:1050}
      ],
      sources,
      html:()=>h.at(84,78,'<div class="axis" id="version"></div>')+
        h.at(840,110,'<div class="axis">One 8 × 8 tile · each colour channel</div><div class="trace">8-bit mean + five 12-bit coefficients</div>')+
        h.at(840,282,h.tex(String.raw`4{,}096\times3\times68\;\text{bits}`,{cls:'sm'})+'<div class="big">104,448 bytes</div>')+
        h.at(840,478,'<div class="axis">5 patterns + mean pattern · 16 bits per entry</div><div class="big">+ 768 bytes</div>',{b:1})+
        h.at(840,665,'<div class="metric acc">'+format(encode(5).bytes)+' bytes</div>',{b:1}),
      draw({g,p,q}){
        g.drawImage(IMG.src,84,140,650,650);g.globalAlpha=p.mix;
        g.drawImage(encode(5).image,84,140,650,650);
        q('#version').textContent=p.mix>.5?'Decoded PCA photo':'Original photo';
      }
    });
    servers(true);
  }
  return {servers,revisit,bill,encode,prepare};
})();
