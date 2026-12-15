'use strict';

const Experiments = (() => {
  const {h}=TALK;
  const photo=['NASA astronaut portrait via scikit-image','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'];
  const pca=['Ng, CS229 XI, PCA and image pixels, pp. 3–5','https://cs229.stanford.edu/notes2020spring/cs229-notes10.pdf#page=3'];
  const dot=(x,y)=>{let z=0;for(let i=0;i<x.length;i++)z+=x[i]*y[i];return z;};
  const vec=()=>new Float64Array(64);
  const matrix=()=>Array.from({length:64},vec);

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
    const training=[],train=[],test=[],mu=vec(),C=matrix();
    for(let y=0;y<512;y+=8)for(let x=0;x<512;x+=8){
      const pixels=IMG.block(y,x),avg=pixels.reduce((a,b)=>a+b)/64;
      const z=pixels.map(v=>v-avg);
      if(x>=128&&x<320&&y>=32&&y<224)test.push({x:x-128,y:y-32,avg,z});
      else{training.push({x,y,avg,z});train.push(z);for(let i=0;i<64;i++)mu[i]+=z[i];}
    }
    for(let i=0;i<64;i++)mu[i]/=train.length;
    for(const z of train)for(let i=0;i<64;i++){
      const a=z[i]-mu[i];
      for(let j=i;j<64;j++)C[i][j]+=a*(z[j]-mu[j]);
    }
    for(let i=0;i<64;i++)for(let j=i;j<64;j++)C[i][j]=C[j][i]=C[i][j]/train.length;
    const basis=eigenvectors(C);
    const cos=IMG.ZZ.slice(1).map(i=>{const e=vec();e[i]=1;return IMG.idct(e);});

    for(const {v} of basis.slice(0,63)){
      let overlap=0;
      for(const b of cos){
        const a=dot(v,b);
        if(Math.abs(a)>Math.abs(overlap))overlap=a;
      }
      if(overlap<0)for(let i=0;i<64;i++)v[i]*=-1;
    }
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
    let stats,trainingImage;
    return cache={build,basis,cos,mu,train:train.length,test:test.length,
      get variance(){return stats ||= spectrum(train,mu,basis,cos);},
      get portrait(){return trainingImage ||= progressive(training,basis,mu);}
    };
  }

  function spectrum(train,mu,basis,cos){
    const detail=train.map(z=>z.map((x,i)=>x-mu[i]));
    const pc=basis.slice(0,63).map(o=>o.value);
    const dc=cos.map(v=>detail.reduce((s,x)=>s+dot(x,v)**2,0)/train.length);
    const total=pc.reduce((s,x)=>s+x,0);
    function cumulative(a){
      const values=[0];
      for(const x of a)values.push(values.at(-1)+100*x/total);
      return values;
    }
    const swap=dc.slice();
    [swap[2],swap[4]]=[swap[4],swap[2]];
    const matches=basis.slice(0,15).map(o=>{
      const a=cos.map(v=>dot(o.v,v));
      const i=a.map(Math.abs).indexOf(Math.max(...a.map(Math.abs)));
      return {i,sign:Math.sign(a[i]),similarity:Math.abs(a[i])};
    });
    return {pc:cumulative(pc),dc:cumulative(dc),swap:cumulative(swap),matches};
  }

  function progressive(train,basis,mu){
    const states=train.map(r=>({x:r.x,y:r.y,w:basis.slice(0,63).map(b=>dot(r.z,b.v)-dot(mu,b.v)),
      values:mu.map(v=>r.avg+v)}));
    const cv=document.createElement('canvas');
    cv.width=cv.height=512;
    const g=cv.getContext('2d'),im=g.createImageData(512,512);
    let last=0,ready=false;
    return k=>{
      if(last===k&&ready)return cv;
      for(const r of states){
        for(let j=Math.min(k,last);j<Math.max(k,last);j++){
          const w=r.w[j]*Math.sign(k-last),v=basis[j].v;
          for(let i=0;i<64;i++)r.values[i]+=w*v[i];
        }
        for(let i=0;i<64;i++){
          const offset=4*((r.y+(i>>3))*512+r.x+(i&7));
          im.data[offset]=im.data[offset+1]=im.data[offset+2]=r.values[i];
          im.data[offset+3]=255;
        }
      }
      last=k;ready=true;
      g.putImageData(im,0,0);
      return cv;
    };
  }
  const standard=['ITU T.81, Annex A.3, DCT and zigzag order','https://www.w3.org/Graphics/JPEG/itu-t81.pdf#page=31'];
  function holdout(){
    TALK.add({
      title:'A blind test on unseen tiles',canvas:true,
      base:{k:5,lift:0,read:0},
      beats:[
        {},
        {lift:1,dur:1650},
        {read:1,dur:990},
        {dur:840,demo:{key:'k',seq:[5,0,1,16,5],round:true,dur:5100}}
      ],
      controls:[{key:'k',label:'Detail coefficients',min:0,max:16,b:3,x:544,y:793}],
      sources:[photo,pca,standard],
      html:()=>h.at(150,29,h.tex(String.raw`\text{RMS error in luma levels}=\sqrt{\textstyle\sum_i(x_i-\hat x_i)^2\,/\,36\,864}`,{cls:'sm'}),{w:1300,b:2})+
        h.at(450,782,'5 detail coefficients per tile',{b:1,e:3,w:700,align:'center',id:'detailCount'}),
      draw({g,p}){
        const {clamp,paint,stroke,write,frame}=TALK.shared.art;
        const lab=fit(),k=Math.round(p.k),t=clamp(p.lift*1.9),s=clamp((p.lift-.53)/.47);
        const size=720,ox=440,oy=90;

        const label=document.querySelector('#detailCount');
        label.textContent=k+(k===1?' detail coefficient per tile':' detail coefficients per tile');
        if(s<1)label.style.opacity=clamp(3*s-2);

        paint(g,1-t,()=>{
          g.drawImage(IMG.src,ox,oy,size,size);
          g.fillStyle='rgba(10,10,10,.65)';g.fillRect(ox,oy,size,size);
        });

        const w=270+t*282,x=ox+180+(524-(ox+180))*t,y=oy+45+(131-(oy+45))*t;
        for(const m of [1,0]){
          const side=m?-1:1,X=x+side*s*363;
          const {cv,rms}=lab.build(k,m);

          g.save();g.beginPath();g.rect(m?0:800,0,800,900);g.clip();
          g.drawImage(IMG.src,128,32,192,192,X,y,w,w);
          paint(g,1-s,()=>frame(g,X,y,w,'#ffd54a',4));
          paint(g,clamp(s*2),()=>{g.imageSmoothingEnabled=false;g.drawImage(cv,X,y,w,w);});
          g.restore();
          const col=m?'#86d8ca':'#ef9fca';
          paint(g,clamp(p.read*6),()=>{
            const bar=w*rms/28;
            stroke(g,X,703,X+w,703,'#373937',12);
            stroke(g,X,703,X+bar*clamp(p.read*1.4),703,col,12);
          });
          paint(g,clamp((p.read-.7)/.3),()=>{
            write(g,m?'DCT':'PCA',X,748,36,col,'left',600);
            write(g,rms.toFixed(2),X+w,748,42,'#f2f0e9','right',600);
          });
        }
      }
    });
  }
  return {holdout,fit,photo,pca,standard};
})();

const CodingLab=(()=>{
  let result;
  function measure(){
    if(result)return result;
    const Q=IMG.qtable(50),freq=new Map(),counts=[],tile=[];
    let bits=0;
    for(let y=0;y<512;y+=8)for(let x=0;x<512;x+=8){
      const co=IMG.dct(IMG.block(y,x).map(v=>v-128));
      const emit=(name,index,n=0,size=0)=>{
        freq.set(name,(freq.get(name)||0)+1);
        bits+=size;
        if(x===IMG.A.block.x && y===IMG.A.block.y){

          const suffix=size?((n<0?2**size-1+n:n).toString(2).padStart(size,'0')):'';
          tile.push({name,index,n,size,suffix});
        }
      };
      let run=0,nonzero=0;
      for(let j=1;j<64;j++){
        const i=IMG.ZZ[j],n=Math.round(co[i]/Q[i]);
        if(!n){run++;continue;}
        nonzero++;
        while(run>=16){emit('15/0',j-run);run-=16;}
        const size=Math.floor(Math.log2(Math.abs(n)))+1;
        emit(run+'/'+size,j,n,size);run=0;
      }
      counts.push(nonzero);
      if(run)emit('EOB',64-run);
    }
    const alphabet=Array.from(freq,([name,count])=>({name,count}));
    const list=alphabet.slice();
    while(list.length>1){
      list.sort((a,b)=>a.count-b.count);
      const [l,r]=list.splice(0,2);list.push({l,r,count:l.count+r.count});
    }
    const total=list[0].count,codes=new Map();
    function walk(node,code){
      if(node.name){
        node.prob=node.count/total;
        node.code=code;
        codes.set(node.name,code);
      }else{walk(node.l,code+'0');walk(node.r,code+'1');}
    }
    walk(list[0],'');
    alphabet.sort((a,b)=>b.count-a.count);
    for(const t of tile)t.code=codes.get(t.name);
    const cost=alphabet.reduce((s,o)=>s+o.count*o.code.length,0);
    const entropy=alphabet.reduce((s,o)=>s-o.prob*Math.log2(o.prob),0);
    return result={counts,cost,bits,total,kinds:freq.size,alphabet,tile,entropy};
  }
  return {measure};
})();

function contextExperiment(){
  const {h,fmt}=TALK;
  let memo;
  function activity(){
    if(memo)return memo;
    const flags=CodingLab.measure().counts.map(n=>+(n>=8));
    const table=[[0,0],[0,0]],cells=[];
    for(let i=0;i<flags.length;i++){
      if(!(i%64))continue;
      const left=flags[i-1],busy=flags[i];
      cells.push({i,left,busy,slot:table[left][busy]++});
    }
    const all=[table[0][0]+table[1][0],table[0][1]+table[1][1]];
    const cost=(row,k)=>-Math.log2(row[k]/(row[0]+row[1]));
    const prefix=[[0],[0]];
    for(const c of cells){
      const n=table[c.left];
      c.z=(c.slot+(c.busy?0:n[1]))/(n[0]+n[1]);
      for(let j=0;j<2;j++)prefix[j].push(prefix[j].at(-1)+cost(j?n:all,c.busy));
    }
    return memo={cells,table,prefix};
  }
  TALK.add({
    title:'How much is a neighbour worth?',canvas:true,
    base:{scan:0,sort:0,price:0},
    beats:[
      {},
      {scan:1,dur:2400},
      {sort:1,dur:1750},
      {price:1,dur:1700}
    ],
    sources:[
      ['NASA, Eileen Collins portrait via scikit-image','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'],
      ['Ballé et al., Nonlinear Transform Coding, Fig. 10\nConditional probability models','https://arxiv.org/pdf/2007.03034#page=9'],
      ['Shannon, A Mathematical Theory of Communication, §6','https://doi.org/10.1002/j.1538-7305.1948.tb01338.x']
    ],
    html:()=>h.at(877,308,'<div class="trace">Busy tiles with a left neighbour</div><div class="metric teal" id="busyCount"></div><div class="axis">At least 8 nonzero detail coefficients</div>',{id:'busyBox',w:650})+
      ['Quiet','Busy'].map((s,i)=>h.at(877,90+186*i,'<div class="trace">'+s+' tile on the left<span id="fraction'+i+'" class="teal semi" style="float:right"></span></div><div id="after'+i+'" class="axis"></div>',{w:620,id:'group'+i})).join('')+
      h.at(877,495,'Ideal cost of the activity map',{cls:'trace',b:3})+
      ['One probability','Using the left tile'].map((s,i)=>h.at(877,565+i*116,s+'<span id="rate'+i+'" style="float:right" class="'+(i?'acc':'pink')+'"></span>',{w:620,b:3})).join(''),
    draw({g,p,q}){
      const {cells,table,prefix}=activity(),limit=Math.floor(cells.length*p.scan),scan=Math.floor(p.price*cells.length);
      const unit=v=>Math.min(1,Math.max(0,v)),x=448-364*unit(p.scan*4),y=90,w=11;
      q('#busyBox').style.opacity=unit((p.scan-.21)/.09)*unit(1-6*p.sort);
      g.drawImage(IMG.src,x,y,64*w,64*w);
      let busy=0;
      for(let n=0;n<limit;n++){
        const c=cells[n],px=x+w*(c.i%64),py=y+w*(c.i>>6);
        busy+=c.busy;

        g.fillStyle=c.busy?'#86d8ca':'#263133';
        g.globalAlpha=.96-.6*Math.sin(Math.PI*p.sort)-.32*unit(p.price*12)*(n>=scan);
        g.fillRect(px,py,w-.4,w-.4);
        if(!p.sort)continue;

        const z=Math.max(0,Math.min(1,(p.sort-.25*n/cells.length)/.75)),s=z*z*(3-2*z);
        const vx=877+620*c.z,vy=187+186*c.left+(c.slot%10)*6;
        g.globalAlpha=Math.min(1,p.sort*6)*(1-Math.max(0,(p.sort-.90)*10));
        g.fillStyle=c.busy?'#86d8ca':'#394043';
        g.fillRect(px+(vx-px)*s,py+(vy-py)*s,10-5*s,10-5*s);
      }
      g.globalAlpha=1;
      q('#busyCount').textContent=fmt.n(busy)+' of '+fmt.n(limit);
      if((limit>0&&limit<cells.length)||(scan>0&&scan<cells.length)){
        const tile=cells[Math.max(0,(scan||limit)-1)].i;
        g.fillStyle='#ffd54a';g.fillRect(x+w,y+w*((tile>>6)+1)-2,w*(tile%64),3);
        g.strokeStyle='#ffd54a';g.lineWidth=3;g.strokeRect(x+w*(tile%64),y+w*(tile>>6),w,w);
      }
      for(let j=0;j<2;j++){
        const [quiet,active]=table[j],fraction=active/(quiet+active),cost=prefix[j][scan];
        const t=Math.max(0,Math.min(1,(p.sort-.87)/.13));
        g.globalAlpha=t;
        g.fillStyle='#394043';g.fillRect(877,187+186*j,620,60);
        g.fillStyle='#86d8ca';g.fillRect(877,187+186*j,620*fraction,60);
        const a=q('#after'+j);q('#group'+j).style.opacity=t;
        a.textContent=fmt.n(active)+' of '+fmt.n(quiet+active)+' tiles are busy';
        q('#fraction'+j).textContent=(100*fraction).toFixed(1)+'% busy';
        g.globalAlpha=1;g.fillStyle=j?'#ffd54a':'#ef9fca';
        g.fillRect(877,615+116*j,620*cost/prefix[0].at(-1),35);
        q('#rate'+j).textContent=fmt.n(cost)+' bits';
      }
    }
  });
}
