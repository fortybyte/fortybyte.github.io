'use strict';
(() => {
  const {paint,ramp,mix,stroke,dot,write,ink,gold,teal,muted}=TALK.shared.art;

  const palette=[teal,'#f3e5d5','#312843','#ff936a','#6472cc'];

  function nearest(x,y,centers,plane=true){
    let best=Infinity,index=0;
    for(let j=0;j<centers.length;j++){
      const c=centers[j],d=(x-c[0])**2+(plane?(y-c[1])**2:0);
      if(d<best){best=d;index=j;}
    }
    return index;
  }

  function kMeans(points,k){
    let centers=[points[0].slice(0,2)],labels=[];
    while(centers.length<k){
      const distances=points.map(([x,y])=>{
        const [a,b]=centers[nearest(x,y,centers)];
        return (a-x)**2+(b-y)**2;
      });
      centers.push(points[distances.indexOf(Math.max(...distances))].slice(0,2));
    }
    const steps=[];
    for(let round=0;round<100;round++){
      const next=points.map(([x,y])=>nearest(x,y,centers));
      if(next.every((a,i)=>a===labels[i]))return {centers,steps};
      labels=next;
      steps.push({centers,labels});
      centers=centers.map((_,j)=>{
        let x=0,y=0,n=0;
        for(let i=0;i<points.length;i++)if(labels[i]===j){
          x+=points[i][0];y+=points[i][1];n++;
        }
        if(!n)throw Error('Empty color group');
        return [x/n,y/n];
      });
    }
    throw Error('Color clustering did not converge');
  }

  let result;
  function experiment(){
    if(result)return result;
    const n=IMG.N,raw=IMG.src.getContext('2d').getImageData(0,0,n,n).data;
    const rows=[];
    for(let y=8;y<n;y+=16)for(let x=8;x<n;x+=16){
      const i=4*(y*n+x);
      rows.push([raw[i],raw[i+1],raw[i+2]]);
    }
    const fit=PCA.fit(rows),{scores,values,modes,mean}=fit;
    const {centers,steps}=kMeans(scores,palette.length);
    const total=values.reduce((a,b)=>a+b);
    const share=k=>(100*values.slice(0,k).reduce((a,b)=>a+b)/total).toFixed(1)+'%';
    const colors=palette.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
    const maps=[0,1].map(()=>{
      const cv=document.createElement('canvas');cv.width=cv.height=n;
      return cv;
    });
    const frames=maps.map(cv=>cv.getContext('2d').createImageData(n,n));
    let changed=0;
    for(let i=0;i<raw.length;i+=4){
      const r=raw[i]-mean[0],g=raw[i+1]-mean[1],b=raw[i+2]-mean[2];
      const [v,w]=modes;
      const x=v[0]*r+v[1]*g+v[2]*b,y=w[0]*r+w[1]*g+w[2]*b;
      const one=nearest(x,y,centers,false),two=nearest(x,y,centers);
      if(one!==two)changed++;
      for(let j=0;j<2;j++){
        const pixel=frames[j].data,c=colors[j?two:one];
        pixel[i]=c[0];pixel[i+1]=c[1];pixel[i+2]=c[2];pixel[i+3]=255;
      }
    }
    maps.forEach((cv,i)=>cv.getContext('2d').putImageData(frames[i],0,0));
    return result={rows,fit,scores,steps,centers,maps,share,changed};
  }

  function camera(turn,flat,side){
    const pitch=mix(1.52,.86,turn)*(1-flat),yaw=mix(-.65,.28,turn)*(1-flat);
    const roll=mix(.57,-.055,turn)*(1-flat);
    const scale=mix(mix(1.92,2.78,turn),1.40,side);
    const [a,b,c,d,e,f]=[Math.cos(pitch),Math.sin(pitch),Math.cos(yaw),Math.sin(yaw),Math.cos(roll),Math.sin(roll)];
    return (x,y,z=0)=>{
      const u=c*x-d*y,v=d*x+c*y,w=a*v+b*z;
      return [mix(mix(449,765,turn),399,side)+scale*(e*u-f*w),
        mix(mix(447,479,turn),465,side)-scale*(f*u+e*w),a*z-b*v];
    };
  }
  function grid(g,screen,line,side){
    const path=(x,y,a,b,color,w=1.5)=>{
      const [u,v]=screen(x,y),[r,s]=screen(a,b);
      stroke(g,u,v,r,s,color,w);
    };
    paint(g,1-line,()=>{
      const sheet=g.createLinearGradient(200,110,1310,750);
      sheet.addColorStop(0,'rgba(104,221,213,.15)');
      sheet.addColorStop(1,'rgba(130,158,224,.065)');
      g.fillStyle=sheet;
      g.beginPath();
      for(const [x,y] of [[-220,-100],[240,-100],[240,100],[-220,100]])g.lineTo(...screen(x,y).slice(0,2));
      g.closePath();g.fill();
      for(let x=-220;x<=240;x+=20)path(x,-100,x,100,x===-220||x===240?'#526e73':'#273a3e');
      for(let y=-100;y<=100;y+=20)path(-220,y,240,y,Math.abs(y)===100?'#526e73':'#273a3e');
      path(0,-100,0,100,'#98afba',2.2);
      const [x,y]=screen(0,100);
      write(g,'PC2',x,y-24,28,ink);
    });
    path(-220,0,240,0,'#98afba',2.2);
    const [x,y]=screen(240,0);
    write(g,'PC1',x+14,y,28,ink,'left');
  }
  function cross(g,x,y,r=11){
    g.lineCap='round';
    for(const [color,w] of [['#0d1419',11],[ink,5]]){
      stroke(g,x-r,y-r,x+r,y+r,color,w);
      stroke(g,x+r,y-r,x-r,y+r,color,w);
    }
  }

  function scene(g,t){
    const {fit,rows,scores,centers,steps,maps,changed,share}=experiment();
    const turn=Math.min(1,t),drop=ramp(t,1,1.56),flat=ramp(t,1.5,2);
    const side=ramp(t,3,3.72),line=ramp(t,4,4.55),compare=ramp(t,4.63,5);
    const screen=camera(turn,flat,side);
    const intro=1-ramp(t,0,.42),showMap=ramp(t,3.58,4);
    const image=(cv,x)=>g.drawImage(cv,x,144,610,610);
    paint(g,intro,()=>{
      image(IMG.src,874);
      write(g,'1,024 pixels in RGB space',441,91,36,ink);
      write(g,'Original portrait',1179,91,36,ink);
    });
    paint(g,ramp(t,.61,1)*(1-ramp(t,1,1.4)),()=>write(g,'How far is each color from the plane?',800,73,37,ink));
    paint(g,ramp(t,1.72,2)*(1-ramp(t,2,2.12)),()=>write(g,'Two scores keep '+share(2)+' of the RGB variance.',800,79,38,ink));
    paint(g,ramp(t,2.13,2.22)*(1-ramp(t,3,3.35)),()=>{
      cross(g,606,81);write(g,'Five k-means centers',638,81,36,ink,'left');
    });
    paint(g,showMap,()=>{
      image(maps[1],874);
      write(g,'PC1 and PC2',1179,91,36,ink);
      paint(g,1-ramp(t,4,4.22),()=>write(g,'Five color groups',421,91,36,ink));
      paint(g,1-ramp(t,4.39,4.61),()=>write(g,'PC1 alone keeps '+share(1)+' of the RGB variance.',800,810,36,gold));
    });
    paint(g,1-compare,()=>{
      paint(g,ramp(turn,.69,1),()=>grid(g,screen,line,side));
      const points=scores.map(([x,y,z],i)=>{
        const [u,v,depth]=screen(x,y*(1-line),z*(1-drop));
        return {u,v,depth,i};
      });
      if(!flat)points.sort((a,b)=>a.depth-b.depth);
      paint(g,ramp(t,.70,1)*(1-drop),()=>{
        for(const {u,v,i} of points){
          const [x,y]=screen(scores[i][0],scores[i][1]);
          stroke(g,x,y,u,v,'rgba(160,228,227,.31)',1.4);
        }
      });

      const it=steps.length*ramp(t,2.05,2.99)**1.8;
      const j=Math.min(steps.length-1,Math.floor(it));
      const assign=ramp(it-j,0,.32),move=ramp(it-j,.34,.99);
      const from=steps[j].centers,to=steps[j+1]?.centers??centers;
      const alpha=g.globalAlpha;
      for(const {u,v,depth,i} of points){
        const light=Math.max(0,Math.min(1,.5+depth/360));
        const r=mix(4+5*light,5.4,flat)*(1-.38*side);
        g.globalAlpha=alpha*mix(.63+.37*light,.91,flat);
        if(flat<1){
          dot(g,u,v,r+1,'#818c92');
          dot(g,u,v,r,'rgb('+rows[i].join(',')+')');
          dot(g,u-.31*r,v-.4*r,.23*r,'rgba(255,255,255,.38)');
        }
        if(flat>0){
          g.globalAlpha*=flat;
          if(assign<1)dot(g,u,v,r,j?palette[steps[j-1].labels[i]]:teal);
          if(assign>0){
            g.globalAlpha*=assign;
            if(steps[j].labels[i]===2)dot(g,u,v,r+.8,'#9186a6');
            dot(g,u,v,r,palette[steps[j].labels[i]]);
          }
        }
      }
      g.globalAlpha=alpha;
      paint(g,ramp(t,2,2.12),()=>{
        to.forEach(([a,b],i)=>{
          const [x,y]=screen(mix(from[i][0],a,move),mix(from[i][1],b,move)*(1-line));
          cross(g,x,y,11-3*side);
        });
      });
    });
    paint(g,compare,()=>{
      image(maps[0],116);
      write(g,'PC1 alone',421,91,36,ink);
      write(g,(100*changed/IMG.N**2).toFixed(1)+'% of pixels change groups.',800,810,38,gold,'center',600);
    });
  }

  TALK.add({
    title:'Do the same colors stay together?',canvas:true,base:{phase:0},
    beats:[
      {},
      {phase:1,dur:2250},
      {phase:2,dur:1800},
      {phase:3,dur:3950},
      {phase:4,dur:1900},
      {phase:5,dur:2450}
    ],
    sources:[Experiments.photo,Experiments.pca,
      ['Andrew Ng, Stanford CS229, k-means clustering\nAssignment and centroid updates, p. 1','https://cs229.stanford.edu/summer2023/cs229-notes7a.pdf#page=1'],
      ['Portrait color groups\nRGB sampling, PCA, k-means and full-image comparison','cluster.js']],
    draw:({g,p})=>scene(g,p.phase)
  });
})();
