'use strict';
// The face is a contiguous test crop. Every training block lies outside it.
const Experiments = (() => {
  const {h}=TALK;
  const photo=['NASA astronaut portrait via scikit-image','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'];
  const pca=['Shlens, A Tutorial on Principal Component Analysis','https://arxiv.org/abs/1404.1100'];
  const dot=(x,y)=>{let z=0;for(let i=0;i<x.length;i++)z+=x[i]*y[i];return z;};
  const vec=()=>new Float64Array(64);
  const matrix=()=>Array.from({length:64},vec);

  // Cyclic Jacobi eigensolver. Each rotation eliminates a covariance entry.
  function eigenvectors(C){
    const V=matrix();
    V.forEach((row,i)=>row[i]=1);
    for(let pass=0;pass<32;pass++){
      let largest=0;
      for(let i=0;i<64;i++)for(let j=i+1;j<64;j++){
        const off=C[i][j];largest=Math.max(largest,Math.abs(off));
        if(Math.abs(off)<1e-10)continue;
        const tau=(C[j][j]-C[i][i])/(2*off);
        const t=(tau<0?-1:1)/(Math.abs(tau)+Math.sqrt(1+tau*tau));
        const c=1/Math.sqrt(1+t*t),s=c*t;
        for(let k=0;k<64;k++){
          if(k!==i&&k!==j){
            const x=C[i][k],y=C[j][k];
            C[i][k]=C[k][i]=c*x-s*y; C[j][k]=C[k][j]=s*x+c*y;
          }
          const a=V[i][k],b=V[j][k];
          V[i][k]=c*a-s*b; V[j][k]=s*a+c*b;
        }
        C[i][i]-=t*off;C[j][j]+=t*off;C[i][j]=C[j][i]=0;
      }
      if(largest<1e-9)break;
    }
    return V.map((v,i)=>({v,value:C[i][i]})).sort((a,b)=>b.value-a.value);
  }

  let cache;
  function fit(){
    if(cache)return cache;
    const train=[],test=[],mu=vec(),C=matrix();
    for(let y=0;y<512;y+=8)for(let x=0;x<512;x+=8){
      const pixels=IMG.block(y,x),avg=pixels.reduce((a,b)=>a+b)/64;
      const z=pixels.map(v=>v-avg);
      if(x>=128&&x<320&&y>=32&&y<224)test.push({x:x-128,y:y-32,avg,z});
      else{train.push(z);for(let i=0;i<64;i++)mu[i]+=z[i];}
    }
    for(let i=0;i<64;i++)mu[i]/=train.length;
    for(const z of train)for(let i=0;i<64;i++){
      const a=z[i]-mu[i];
      for(let j=i;j<64;j++)C[i][j]+=a*(z[j]-mu[j]);
    }
    for(let i=0;i<64;i++)for(let j=i;j<64;j++)C[i][j]=C[j][i]=C[i][j]/train.length;
    const basis=eigenvectors(C);
    const cos=IMG.ZZ.slice(1).map(i=>{const e=vec();e[i]=1;return IMG.idct(e);});
    for(const r of test){
      const z=r.z.map((v,i)=>v-mu[i]);
      r.weights=[basis.map(o=>dot(z,o.v)),cos.map(v=>dot(r.z,v))];
    }
    const images=new Map();
    function build(k,method){
      const key=method+'-'+k;
      if(images.has(key))return images.get(key);
      const cv=document.createElement('canvas');cv.width=cv.height=192;
      const g=cv.getContext('2d'),im=g.createImageData(192,192);
      let error=0;
      for(const r of test){
        const rec=method===0?mu.slice():vec();
        for(let j=0;j<k;j++){
          const v=method===0?basis[j].v:cos[j],w=r.weights[method][j];
          for(let i=0;i<64;i++)rec[i]+=w*v[i];
        }
        for(let i=0;i<64;i++){
          error+=(r.z[i]-rec[i])**2;
          const off=4*((r.y+(i>>3))*192+r.x+(i&7));
          im.data[off]=im.data[off+1]=im.data[off+2]=r.avg+rec[i];im.data[off+3]=255;
        }
      }
      g.putImageData(im,0,0);
      const out={cv,rms:Math.sqrt(error/(192*192))};images.set(key,out);return out;
    }
    return cache={build,basis,mu,train:train.length,test:test.length};
  }
  function holdout(){
    TALK.add({
      title:'Can the learned patterns reconstruct unseen tiles?',minutes:4,canvas:true,
      base:{k:1,compare:0},
      beats:[
        {},
        {demo:{key:'k',seq:[1,0,16,5],round:true,dur:3300}},
        {compare:1,inspect:'k'}
      ],
      controls:[{key:'k',label:'Detail terms',min:0,max:16,b:1,x:560,y:776}],
      sources:[photo,pca],
      html:()=>h.at(65,96,'<div class="axis">Training tiles outside the square</div><div class="trace">3,520 tiles</div>')+
        h.at(65,675,'<div class="axis acc">576 tiles held out</div>')+
        [0,1].map((m)=>h.at(565+500*m,96,'<div class="axis '+(m?'teal':'acc')+'">'+(m?'DCT · zigzag':'PCA · learned outside the square')+'</div><div class="trace" id="terms'+m+'"></div>',{b:m*2})+
        h.at(565+500*m,675,'<div class="axis" id="rms'+m+'"></div>',{b:m*2})).join(''),
      draw({g,p,q}){
        const k=Math.round(p.k),lab=fit();
        g.drawImage(IMG.src,65,211,448,448);
        g.strokeStyle='#ffd54a';g.lineWidth=4;g.strokeRect(177,239,168,168);
        g.imageSmoothingEnabled=false;
        for(const m of [0,1]){
          if(m&&!p.compare)continue;
          const {cv,rms}=lab.build(k,m);
          g.globalAlpha=m?p.compare:1;g.drawImage(cv,565+500*m,211,448,448);
          q('#terms'+m).textContent=k+' detail '+(k===1?'term':'terms')+' + mean';
          q('#rms'+m).textContent='RMS error   '+rms.toFixed(2)+' levels';
        }
      }
    });
  }

  function loss(pairData){
    TALK.add({
      title:'Why maximum variance gives minimum squared error',minutes:3,canvas:true,
      base:{angle:0,drop:0},
      beats:[
        {},
        {drop:1},
        {angle:45,dur:1450}
      ],
      sources:[photo,pca],
      html:()=>h.at(805,110,h.tex(String.raw`\hat z=(v^\top z)\,v\qquad \|v\|=1`))+
        h.at(805,241,h.tex(String.raw`\|z\|^2=\textcolor{#ffd54a}{\|\hat z\|^2}+\textcolor{#ff8f87}{\|z-\hat z\|^2}`),{b:1})+
        h.at(805,368,h.tex(String.raw`\mathrm{MSE}=\mathrm{tr}(\Sigma)-v^\top\Sigma v`),{b:2})+
        h.at(805,522,'<div class="axis">Mean squared distance per pair</div><div id="loss" class="metric red"></div><div id="gain" class="axis"></div>')+
        h.at(805,751,'<div class="trace acc">Maximum variance → minimum error</div>',{b:2}),
      draw({g,p,q}){
        const D=pairData(),t=p.angle*Math.PI/180,u=Math.cos(t),v=Math.sin(t);
        g.translate(397,445);g.save();g.beginPath();g.rect(-321,-321,642,642);g.clip();
        g.strokeStyle='#494946';g.lineWidth=2;g.strokeRect(-320,-320,640,640);
        let err=0,base=0;g.fillStyle='rgba(134,216,202,.45)';
        for(const [a,b] of D.pts){
          const x=a-D.mx,y=b-D.my;err+=(y*u-x*v)**2;base+=y*y;
          g.fillRect(2*x,-2*y,2,2);
        }
        g.strokeStyle='#ffd54a';g.lineWidth=3;g.beginPath();g.moveTo(-510*u,510*v);g.lineTo(510*u,-510*v);g.stroke();
        for(const [a,b] of D.ticks.slice(0,28)){
          const x=2*(a-D.mx),y=2*(b-D.my),w=x*u+y*v;
          g.strokeStyle='#ff8f87';g.lineWidth=2;g.beginPath();g.moveTo(x,-y);g.lineTo(x+p.drop*(w*u-x),-y-p.drop*(w*v-y));g.stroke();
        }
        g.restore();g.fillStyle='#bdbbb5';g.font='24px "Fira Sans"';g.fillText('Centred pairs · seed 12345',-320,368);
        g.fillStyle='#ffd54a';g.fillText(Math.round(p.angle)+'°',249,368);
        q('#loss').textContent=(err/D.pts.length).toFixed(1);
        q('#gain').textContent=(100*(1-err/base)).toFixed(1)+'% reduction from the horizontal axis';
      }
    });
  }
  return {holdout,fit,loss};
})();

// Price the AC stream from the actual portrait. A deterministic Huffman tree
// illustrates the symbol cost without claiming a byte-compatible JPEG file.
const CodingLab=(()=>{
  const {h}=TALK;
  let result;
  function measure(){
    if(result)return result;
    const Q=IMG.qtable(50),freq=new Map();
    let bits=0,first;
    const counts=[];
    for(let y=0;y<512;y+=8)for(let x=0;x<512;x+=8){
      const co=IMG.dct(IMG.block(y,x).map(v=>v-128));
      const emit=(sym)=>freq.set(sym,(freq.get(sym)||0)+1);
      let run=0,nonzero=0;
      for(const i of IMG.ZZ.slice(1)){
        const n=Math.round(co[i]/Q[i]);
        if(!n){run++;continue;}
        nonzero++;
        while(run>=16){emit('15/0');run-=16;}
        const size=Math.floor(Math.log2(Math.abs(n)))+1,key=run+'/'+size;
        if(x===IMG.A.block.x&&y===IMG.A.block.y&&!first)first={n,size,key,i,co:co[i],q:Q[i]};
        emit(key);run=0;bits+=size;
      }
      counts.push(nonzero);
      if(run)emit('EOB');
    }
    const list=Array.from(freq,([name,count])=>({name,count})),codes=new Map();
    while(list.length>1){
      list.sort((a,b)=>a.count-b.count);
      const [l,r]=list.splice(0,2);list.push({l,r,count:l.count+r.count});
    }
    function walk(node,code){
      if(node.name)codes.set(node.name,code);
      else{walk(node.l,code+'0');walk(node.r,code+'1');}
    }
    walk(list[0],'');
    const cost=Array.from(freq,([sym,count])=>codes.get(sym).length*count).reduce((a,b)=>a+b,0);
    const payload=(first.n<0?2**first.size-1+first.n:first.n).toString(2).padStart(first.size,'0');
    return result={counts,...first,payload,code:codes.get(first.key),cost,bits,total:list[0].count,kinds:freq.size};
  }
  function stream(){
    TALK.add({
      title:'From one cosine to a bit string',minutes:3,
      beats:[{},
        {},
        {}],
      sources:[['JPEG T.81, Annex F, sequential AC coding','https://www.w3.org/Graphics/JPEG/itu-t81.pdf'],['Huffman, Minimum-Redundancy Codes','https://doi.org/10.1109/JRPROC.1952.273898']],
      html:()=>{
        const {co,q,n,size,key,payload,code}=measure();
        return h.at(110,100,'<div class="axis">First AC coefficient · quality 50</div>')+
          h.at(110,180,h.tex(String.raw`\operatorname{round}\!\left(\frac{${co.toFixed(2)}}{${q}}\right)=\textcolor{#ffd54a}{${n}}`,{cls:'lg'}))+
          h.at(830,130,'<div class="axis">After multiplying back</div><div class="metric">'+(n*q).toString().replace('-','−')+'</div>')+
          h.at(110,372,'<div class="axis">Zeros skipped / magnitude bits</div><div class="metric teal">'+key+'</div>',{b:1})+
          h.at(830,372,'<div class="axis">Negative value · '+size+' bits</div><div class="big">'+(2**size-1)+' − '+Math.abs(n)+' = '+parseInt(payload,2)+'</div>',{b:1})+
          h.at(110,583,'<div class="axis">Fitted Huffman table · '+key+' → prefix</div><div class="metric mono teal" style="font-size:64px">'+code+'</div>',{b:2})+
          h.at(830,583,'<div class="axis">Value bits</div><div class="metric mono acc" style="font-size:64px">'+payload+'</div>',{b:2})+
          h.at(1260,607,'<div class="big">'+(code.length+size)+' bits</div>',{b:2});
      }
    });
  }
  function bill(){
    TALK.add({
      title:'Where the bits go',minutes:2,canvas:true,base:{save:0},
      beats:[{},
        {save:1,dur:890}],
      sources:[['JPEG T.81, Annex F','https://www.w3.org/Graphics/JPEG/itu-t81.pdf']],
      html:()=>{
        const {total,kinds}=measure();
        return h.at(120,85,'<div class="trace">Luma AC · 4,096 tiles · quality 50</div><div class="axis">'+total.toLocaleString('en')+' symbols · '+kinds+' kinds</div>')+
          h.at(120,250,'<span class="axis">Fixed length</span>')+
          h.at(120,440,'<span class="axis">Fitted Huffman code</span>')+
          h.at(120,684,'<div class="axis"><span class="teal">Symbol bits</span>　 +　 <span class="acc">Value bits</span></div>')+
          h.at(900,670,'<div class="big acc"><span id="saved"></span> bits saved</div><div class="axis">Before DC, colour and file overhead</div>',{b:1});
      },
      draw({g,p,q}){
        const {bits,cost,total,kinds}=measure(),fixed=total*Math.ceil(Math.log2(kinds)),scale=1100/(fixed+bits);
        q('#saved').textContent=Math.round((fixed-cost)*p.save).toLocaleString('en');
        for(let i=0;i<2;i++){
          const a=i?Math.round(fixed+(cost-fixed)*p.save):fixed,y=300+190*i;
          g.fillStyle='#86d8ca';g.fillRect(120,y,a*scale,90);
          g.fillStyle='#ffd54a';g.fillRect(120+a*scale,y,bits*scale,90);
          g.fillStyle='#111';g.font='600 30px "Fira Sans"';g.textAlign='center';
          g.fillText(a.toLocaleString('en'),120+a*scale/2,y+56);
          g.fillText(bits.toLocaleString('en'),120+(a+bits/2)*scale,y+56);
          g.fillStyle='#f2f0e9';g.textAlign='left';g.fillText((a+bits).toLocaleString('en')+' bits',152+(a+bits)*scale,y+56);
        }
      }
    });
  }
  return {stream,bill,measure};
})();

// A small probability model the decoder can reproduce using the previous tile.
function contextExperiment(){
  const {h}=TALK;
  TALK.add({
    title:'How much is a neighbour worth?',minutes:2,canvas:true,base:{mask:0},
    beats:[
      {},
      {mask:1,dur:920},
      {},
      {}
    ],
    sources:[['Ballé et al., Nonlinear Transform Coding','https://arxiv.org/abs/2007.03034'],['Shannon, A Mathematical Theory of Communication','https://doi.org/10.1002/j.1538-7305.1948.tb01338.x']],
    html:()=>h.at(88,58,'<div class="axis">Quality 50 · 64 × 64 tiles</div>')+
      h.at(88,817,'<div class="axis teal">Teal · 8 or more nonzero AC coefficients</div>',{b:1})+
      h.at(895,124,'<div class="axis">Chance of a teal tile</div><div class="metric" id="prior"></div>',{b:1})+
      h.at(895,317,'<div class="axis">Given the tile to its left</div><div id="conditional" class="big"></div>',{b:2})+
      h.at(895,568,'<div class="axis">Ideal cost · 4,032 flags</div><div id="rates" class="trace"></div><div class="axis">Excludes the model and first column</div>',{b:3}),
    draw({g,q,p}){
      const {counts}=CodingLab.measure(),table=[[0,0],[0,0]];
      g.drawImage(IMG.jpegImg(50).img,88,110,688,688);g.globalAlpha=p.mask;
      for(let i=0;i<4096;i++){
        const active=+(counts[i]>=8),x=i%64,y=i>>6;
        if(x)table[+(counts[i-1]>=8)][active]++;
        g.fillStyle=active?'#86d8ca':'#242827';
        g.fillRect(88+10.75*x,110+10.75*y,10.85,10.85);
      }
      const [a,b]=table,all=[a[0]+b[0],a[1]+b[1]];
      const prob=([n,k])=>(100*k/(n+k)).toFixed(1)+'%';
      const price=row=>row.reduce((v,n)=>n?v-n*Math.log2(n/(row[0]+row[1])):v,0);
      q('#prior').textContent=prob(all);
      q('#conditional').innerHTML='<span class="q">Dark　'+prob(a)+'</span><br><span class="teal">Teal　 '+prob(b)+'</span>';
      q('#rates').innerHTML='One probability　'+Math.round(price(all))+' bits<br><span class="teal">With context　'+Math.round(price(a)+price(b))+' bits</span>';
    }
  });
}
