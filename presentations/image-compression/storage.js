'use strict';

const StorageDemo=(()=>{
  const {h}=TALK;
  const daily=10_000_000, retention=30, capacity=10e12, price=240;
  const format=n=>n.toLocaleString('en-US');
  function bill(bytes,days=retention){
    const tb=bytes*daily*days/1e12,servers=Math.ceil(bytes*daily*days/capacity);
    return {tb,servers,cost:servers*price};
  }

  const copies=new Map();
  function encode(k){
    if(copies.has(k))return copies.get(k);
    const {basis,mu}=Experiments.fit();
    const tableBytes=(k+1)*64*2;
    const data=new Uint8Array(tableBytes+4096*3*(8+12*k)/8);
    const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
    for(let j=0;j<=k;j++)for(let i=0;i<64;i++){
      const value=j?basis[j-1].v[i]*32767:mu[i]*128;
      view.setInt16(2*(64*j+i),Math.round(value));
    }
    let cursor=tableBytes*8;
    function write(v,n){
      for(let b=n-1;b>=0;b--,cursor++)
        data[cursor>>3]|=((v>>b)&1)<<(7-(cursor&7));
    }
    const rgb=Photos.cat.rgba,z=new Float64Array(64);
    for(let block=0;block<4096;block++)for(let ch=0;ch<3;ch++){
      const start=((block>>6)*4096+(block&63)*8)*4+ch;
      let sum=0;
      for(let i=0;i<64;i++)sum+=z[i]=rgb[start+4*((i>>3)*512+(i&7))];
      write(Math.round(sum/64),8);
      for(let i=0;i<64;i++)z[i]-=sum/64+mu[i];
      for(let j=0;j<k;j++){
        let w=0;
        for(let i=0;i<64;i++)w+=z[i]*basis[j].v[i];
        if (Math.round(w)<-2048 || Math.round(w)>2047) throw Error("PCA coefficient overflow");
        write(Math.round(w),12);
      }
    }
    if(cursor!==data.length*8)throw Error('Unexpected PCA payload length');
    const image=decode(data,k);
    const result={image,bytes:data.length,tableBytes,data};
    copies.set(k,result);return result;
  }
  function decode(data,k){
    const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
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

  const sampleSource=['NASA, Eileen Collins portrait (scikit-image)','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'];
  const sources=[Photos.source('cat'),sampleSource,['Teaching codec and storage calculation, encode(), decode() and bill()','storage.js']];
  const quantity=(n,suffix)=>format(n)+' '+suffix+(n===1?'':'s');

  function rack(g,tb){
    const rect=(x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
    const metal=g.createLinearGradient(0,202,0,745);
    metal.addColorStop(0,'#494a48');metal.addColorStop(.35,'#2f3233');metal.addColorStop(1,'#202222');
    for(let col=0;col<3;col++){
      const left=76+col*263;
      rect(left,193,248,547,metal,10);
      rect(left+3,196,242,541,'#141617',8);
      for(let i=0;i<8;i++){
        const y=204+65*i,x=left+10;
        const fraction=Math.max(0,Math.min(1,tb/10-col*8-i));
        const on=fraction>0;
        rect(x,y,228,60,on?'#434c4b':'#252728',5);
        rect(x+2,y+2,224,56,on?'#233332':'#1a1c1c',4);
        rect(x+13,y+26,8,8,on?'#a5f1df':'#494946',4);
        rect(x+32,y+15,184,30,'#101111',4);
        for(let j=0;j<10;j++){
          const f=Math.max(0,Math.min(1,fraction*10-j));
          rect(x+36+j*18,y+19,14,22,'#292c2b',1);
          if(f)rect(x+36+j*18,y+19,14*f,22,'#86d8ca',1);
        }
        if(on&&fraction<1){
          g.strokeStyle='#ffd54a';g.lineWidth=2.5;
          g.beginPath();g.roundRect(x+1.5,y+1.5,225,57,4);g.stroke();
        }
      }
    }
  }
  function servers(after){
    const raw=bill(IMG.A.rawBytes);
    TALK.add({
      title:after?'How many servers can we retire?':'A month of raw uploads',canvas:true,
      base:{days:after?30:0,change:0,k:5},
      beats:after?[
        {},
        {change:1,dur:2400},
        {k:6,dur:790},
        {k:7,dur:790},
        {demo:{key:'k',seq:[7,0,0,12,12,5],dur:6200,round:true}}
      ]:[
        {},
        {days:1,dur:1220},
        {days:30,dur:2680},
        {dur:620}
      ],
      ...(after?{controls:[{key:'k',label:'Directions',min:0,max:12,x:925,y:778,b:4}]}:{}),
      sources:after?sources:[sources[2]],
      html:()=>h.at(76,74,'10 million uploads a day',{cls:'huge'})+
        h.at(76,762,'10 TB per server',{cls:'trace'})+
        h.at(925,90,'<div class="trace" id="kind"></div><div class="big semi" id="size"></div>')+
        h.at(925,265,'<div class="trace" id="days"></div><div class="metric teal" id="volume"></div>',{b:after?0:1})+
        h.at(925,461,'<div class="huge" id="machines"></div>',{b:after?0:1})+
        h.at(925,563,'<div class="axis">$240 per server each month</div><div class="metric acc" id="rent"></div>',{b:after?0:3})+
        (after?h.at(925,703,'<div class="trace" id="savings"></div>',{b:1}):''),
      draw({g,p,q}){
        const k=Math.round(p.k),n=Math.round(p.days*100)*(daily/100);
        const bytes=after?encode(k).bytes:IMG.A.rawBytes;
        const converted=Math.round(n*p.change),totalBytes=(n-converted)*IMG.A.rawBytes+converted*bytes;
        const volume=totalBytes/1e12,servers=Math.ceil(totalBytes/capacity),rent=servers*price;
        rack(g,volume);
        const moving=converted>0&&converted<n;
        q('#kind').textContent=moving?'Converting raw RGB to PCA':converted?'PCA with '+quantity(k,'direction'):'Raw RGB';
        q('#size').textContent=moving?format(converted)+' of 300 million':format(converted?bytes:IMG.A.rawBytes)+' bytes per photo';
        q('#days').textContent=quantity(Math.round(n/daily*100)/100,'day')+' retained';
        q('#volume').textContent=volume.toFixed(2)+' TB';
        q('#machines').textContent=quantity(servers,'server');
        q('#rent').textContent='$'+format(rent);
        if(after){
          q('#savings').textContent='$'+format(raw.cost-rent)+' saved per month';
          g.save();g.imageSmoothingEnabled=false;
          g.drawImage(Photos.cat.src,160,128,128,128,1343,293,190,190);
          g.globalAlpha=p.change;
          g.drawImage(encode(k).image,160,128,128,128,1343,293,190,190);g.restore();
        }
      }
    });
  }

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
      title:'What must travel with the five scores?',canvas:true,
      base:{lift:0,fields:0,all:0,table:0,decode:0},
      beats:[
        {},
        {lift:1,dur:1590},
        {fields:1,dur:1050},
        {all:1,dur:1970},
        {table:1,dur:1530},
        {decode:1,dur:2400}
      ],
      sources,
      html:()=>h.at(840,62,'<div class="trace">Red channel</div><div class="metric pink">8 + 5 × 12 = 68 bits</div>',{id:'allocation'})+
        h.at(840,361,'<div class="trace"><span id="tally"></span> tiles × 3 channels × 68 bits</div>'+
          '<div id="payload" class="big semi"></div>',{id:'repeat'})+
        h.at(840,680,h.tex(String.raw`6\times 64\times 16\;\text{bits}\div 8`,{cls:'sm'})+
          '<div class="big semi">+ '+format(encode(5).tableBytes)+' bytes</div>',{id:'table'})+
        h.at(840,129,'<div class="trace pink">Five scores per tile and channel</div><div class="metric acc">'+format(encode(5).bytes)+' bytes</div>',{id:'file'}),
      draw({g,p,q}){
        const step=(v,a=0,b=1)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
        const x=442-382*step(p.lift,0,.64),y=92,w=716,packed=encode(5);
        const bx=216,by=168,cell=w/64,l=x+bx*w/512,t=y+by*w/512;
        const clear=1-step(p.decode,0,.25),wipe=step(p.decode,.22,.88);
        g.imageSmoothingQuality='high';g.drawImage(Photos.cat.src,x,y,w,w);
        if(wipe){
          g.save();g.beginPath();g.rect(x,y,w*wipe,w);g.clip();
          g.drawImage(packed.image,x,y,w,w);g.restore();
          g.globalAlpha=Math.sin(Math.PI*wipe);g.fillStyle='#ffd54a';g.fillRect(x+w*wipe-2,y,4,w);
        }
        g.globalAlpha=step(p.lift,0,.35)*clear*(1-step(p.all,0,.12));g.lineWidth=3;g.strokeStyle='#ffd54a';g.strokeRect(l-2,t-2,cell+4,cell+4);
        g.imageSmoothingEnabled=false;
        for(let ch=2;ch>=0;ch--){
          const f=step(p.lift,.42+ch*.05,.9+ch*.05),end=844+ch*235;
          const left=l+(end-l)*f,top=t+(328-t)*f;
          const size=cell+(204-cell)*f;
          g.globalAlpha=step(f,0,.2)*(1-step(p.fields,0,.35));
          if(!g.globalAlpha)continue;
          for(let i=0;i<64;i++){
            const v=Photos.cat.rgba[4*((by+(i>>3))*512+bx+(i&7))+ch];
            const c=[0,0,0];c[ch]=v;g.fillStyle='rgb('+c.join(',')+')';
            g.fillRect(left+(i&7)*size/8,top+(i>>3)*size/8,size/8+.5,size/8+.5);
          }
          g.fillStyle='#f2f0e9';g.font='32px "Fira Sans"';g.textAlign='center';
          g.globalAlpha*=step(p.lift,.87,1);
          g.fillText(['Red','Green','Blue'][ch],left+size/2,top+size+54);
        }

        let ptr=packed.tableBytes*8+(by/8*64+bx/8)*3*68;
        function bits(n){
          let u=0;
          for(let i=0;i<n;i++,ptr++)u=u*2+((packed.data[ptr>>3]>>(7-(ptr&7)))&1);
          return n===12&&u>=2048?u-4096:u;
        }
        const fields=step(p.fields,.39,1)*clear;
        q('#allocation').style.opacity=fields;
        g.globalAlpha=fields;g.textAlign='center';g.textBaseline='middle';
        let pos=840;
        for(let i=0;i<6;i++){
          const n=i?12:8,c=i?'#ef9fca':'#f2f0e9',mid=pos+5*n-2;
          g.fillStyle=c;g.fillRect(pos,225,10*n-4,54);
          g.font='600 28px "Fira Sans"';g.fillStyle='#111';g.fillText(String(bits(n)).replace('-','−'),mid,252);
          pos+=10*n;
        }
        g.font='27px "Fira Sans"';g.fillStyle='#f2f0e9';
        g.fillText('Average',882,308);
        g.fillStyle='#ef9fca';g.fillText('5 signed scores × 12 bits',1221,308);

        const rows=Math.round(64*p.all),progress=rows/64,body=packed.bytes-packed.tableBytes;
        q('#repeat').style.opacity=step(p.all,0,.23)*clear;
        q('#tally').textContent=format(rows*64);
        q('#payload').textContent='÷ 8 = '+format(progress*body)+' bytes';
        if(p.all>0&&p.all<1){
          const scan=step(p.all,0,.1)*(1-step(p.all,.89,1));
          g.globalAlpha=.45*scan;g.fillStyle='#111';g.fillRect(x,y+progress*w,w,w*(1-progress));
          g.globalAlpha=scan;g.fillStyle='#ef9fca';g.fillRect(x,y+progress*w-2,w,4);
          for(let j=1;j<64;j++)g.fillRect(x+j*cell-1,y+progress*w-6,2,12);
        }
        g.globalAlpha=clear*step(p.all,0,.23)*(1-step(p.all,.85,1));
        g.fillStyle='#303332';g.fillRect(840,481,676,5);g.fillStyle='#ef9fca';g.fillRect(840,481,676*progress,5);
        if(p.table>0){
          g.globalAlpha=step(p.table,0,.33)*clear;
          g.fillStyle='#f2f0e9';g.font='30px "Fira Sans"';g.textAlign='left';
          g.fillText('Once per photo, 1 mean pattern + 5 directions',840,519);

          const table=new DataView(packed.data.buffer);
          for(let i=0;i<6;i++){
            g.globalAlpha=clear*step(p.table,.09+i*.09,.36+i*.09);
            const a=Float64Array.from({length:64},(_,j)=>table.getInt16(2*(64*i+j)));
            TALK.shared.pattern(g,a,840+i*116,556,96);
          }
        }
        q('#table').style.opacity=step(p.table,.65,1)*clear;
        q('#file').style.opacity=step(p.decode,.28,.64);
        if(p.decode>.35){
          const reveal=step(p.decode,.35,.78),left=x+176*w/512,top=y+152*w/512;
          g.globalAlpha=reveal;g.strokeStyle='#ffd54a';g.lineWidth=3;
          g.strokeRect(left,top,w/8,w/8);
          for(let i=0;i<2;i++){
            const u=840+352*i;
            g.globalAlpha=reveal;g.drawImage(Photos.cat.src,176,152,64,64,u,355,322,322);
            if(i){
              g.globalAlpha=reveal*step(p.decode,.62,1);
              g.drawImage(packed.image,176,152,64,64,u,355,322,322);
            }
            g.textAlign='left';g.fillStyle='#f2f0e9';g.font='32px "Fira Sans"';
            g.fillText(i?'Decoded PCA':'Original',u,722);
          }
        }
      }
    });
    servers(true);
  }
  return {servers,revisit,bill,encode,decode,prepare};
})();
