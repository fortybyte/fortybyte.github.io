'use strict';
const PixelAxes=(()=>{
  const beats=[
    {t:2,dur:1450},
    {t:3,dur:2820},
    {t:4,dur:2870},
    {t:5,dur:1260},
    {t:6,dur:3230},
    {t:7,dur:2560},
    {t:8,dur:2130}
  ];

  function phase(t){
    if(Number.isInteger(t))return t;
    const k=Math.floor(t);
    let a=0,b=1;
    for(let i=0;i<24;i++){
      const s=(a+b)/2;
      if(s*s*s*(10+s*(-15+6*s))<t-k)a=s;else b=s;
    }
    return k+(a+b)/2;
  }

  function draw(g,t,values){
    const {mix,ramp,paint,dot,stroke,write,muted,gold,teal,pink}=TALK.shared.art;
    const u=phase(t),step=(a,b)=>ramp(u,a,b);
    const colors=[teal,pink,'#6bc9ff'];
    const [first,second,third]=values;
    const line=step(1,2),change=step(3.17,3.69),plane=step(3.50,4);
    const tilt=step(6,6.76),depth=step(6.25,7),turn=step(7,8);
    const equal=step(4,5)-step(5.56,6);
    const sweep=-96*step(2,2.39)+192*step(2.39,3)-96*step(3,3.38);
    const brighten=96*(step(5,5.46)-step(5.56,6));
    const level=[Math.round(first+sweep+brighten),Math.round(mix(second,first,equal)+brighten),third];
    const swatch=[1,step(3.39,3.88),step(6.17,6.78)];
    const size=320-100*change-80*tilt,mid=800-416*change-24*tilt;
    const top=280-142*line+148*change+59*tilt;
    let left=mid-size*(1+swatch[1]+swatch[2])/2;
    for(let i=0;i<3;i++){
      const amount=swatch[i],w=size*amount,v=level[i];
      if(!w)continue;
      g.fillStyle='rgb('+v+','+v+','+v+')';
      g.fillRect(left,top,w,size);
      paint(g,step(1.16,1.75)*ramp(amount,.48,1),()=>{
        write(g,v,left+w/2,top+size+64-12*tilt,74-10*change-8*tilt,colors[i],'center',600);
      });
      left+=w;
    }
    if(!line)return;

    const yaw=(23*tilt+31*turn)*Math.PI/180;
    const pitch=(20*tilt-2*turn+12*Math.sin(Math.PI*turn))*Math.PI/180;
    const c=Math.cos(yaw),s=Math.sin(yaw),h=Math.sin(pitch),v=Math.cos(pitch);
    const edge=1060-480*change-122*tilt-10*turn-43*Math.sin(Math.PI*turn);
    const cx=800+302*change-16*tilt,cy=650+56*change-(530-240*change)*plane+10*tilt;
    const point=(x,y=0,z=0)=>{
      const a=x-.5,b=(y-.5)*plane,d=(z-.5)*depth;
      return [cx+edge*(c*a-s*d),cy+edge*(h*(s*a+c*d)-v*b)];
    };
    const path=(a,b,color,width=2)=>stroke(g,...a,...b,color,width);
    const [x,y,z]=level.map(n=>n/255);
    const origin=point(0),ends=[point(1),point(0,1),point(0,0,1)];
    const ticks=[point(x),point(0,y),point(0,0,z)];
    const p=point(x,y,z),foot=point(x,y);
    const shade=(a,b,d,e,color)=>{
      g.fillStyle=color;
      g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...d);g.lineTo(...e);g.closePath();g.fill();
    };
    paint(g,plane,()=>{
      shade(origin,ends[0],point(1,1),ends[1],'#182222');
      for(let j=1;j<=8;j++){
        const f=j/8;
        path(point(0,f),point(1,f),j===8?'#667471':'#354443',j===8?2:1.3);
        path(point(f),point(f,1),j===8?'#667471':'#354443',j===8?2:1.3);
      }
    });
    paint(g,depth,()=>{
      shade(origin,ends[2],point(0,1,1),ends[1],'#6bc9ff0c');
      shade(origin,ends[2],point(1,0,1),ends[0],'#d8ffff0b');
      for(const f of [.25,.5,.75]){
        path(point(0,0,f),point(1,0,f),'#304041',1.5);
        path(point(0,0,f),point(0,1,f),'#304041',1.5);
        path(point(f),point(f,0,1),'#304041',1.5);
        path(point(0,f),point(0,f,1),'#304041',1.5);
      }
      for(const i of [0,1]){
        path(point(i,0,1),point(i,1,1),'#859190',2);
        path(point(0,i,1),point(1,i,1),'#859190',2);
      }
      for(const [i,j] of [[0,1],[1,0],[1,1]])path(point(i,j),point(i,j,1),'#859190',2);
    });
    paint(g,step(4.54,5.05)-step(5.67,6),()=>{
      g.setLineDash([12,9]);
      path(origin,point(1,1),'#dddcd5',3);
    });

    const spread=step(1.16,1.92);
    const axisAlpha=[ramp(spread,0,.16),plane,depth];
    for(let i=0;i<3;i++){
      paint(g,axisAlpha[i],()=>{
        const a=i?origin:point(x*(1-spread)),b=i?ends[i]:point(x+(1-x)*spread);
        const color=colors[i];
        if(i<2)paint(g,(1-tilt)*(i===1?ramp(plane,.2,.8):1),()=>{
          const shade=g.createLinearGradient(...a,...b);
          shade.addColorStop(0,'#000');shade.addColorStop(1,'#fff');
          const offset=i?[-15,0]:[0,15];
          const shift=([x,y])=>[x+offset[0],y+offset[1]];
          path(shift(a),shift(b),'#656561',21);
          path(shift(a),shift(b),shade,18);
        });
        path(a,b,color,4);
        paint(g,ramp(i===0?spread:axisAlpha[i],.59,1),()=>{
          const dx=[24,0,-24][i],dy=i===1?-43:0;
          write(g,'Pixel '+(i+1),b[0]+dx,b[1]+dy,32,color,['left','center','right'][i],600);
        });
      });
    }
    paint(g,step(1.68,2)*(1-step(6,6.28)),()=>{
      const [a,b]=origin,[r]=ends[0];
      write(g,0,a-14*plane,b+58,27,muted);
      write(g,255,r,b+58,27,muted);
      paint(g,ramp(plane,.26,.79),()=>write(g,255,a-46,ends[1][1],27,muted,'right'));
      paint(g,ramp(plane,.35,.82),()=>{
        write(g,level[0],ticks[0][0],b+58,36,colors[0],'center',600);
        write(g,level[1],a-46,ticks[1][1],36,colors[1],'right',600);
      });
    });
    paint(g,plane,()=>{
      g.setLineDash([8,7]);
      for(let i=0;i<2;i++)path(ticks[i],foot,colors[i],3);
    });
    paint(g,depth,()=>{
      g.setLineDash([8,7]);
      path(ticks[2],point(x,0,z),colors[2],2.5);
      path(point(x,0,z),p,colors[2],2.5);
      g.setLineDash([]);
      path(foot,p,colors[2],4);

      path([foot[0]-5,foot[1]-5],[foot[0]+5,foot[1]+5],muted,2);
      path([foot[0]-5,foot[1]+5],[foot[0]+5,foot[1]-5],muted,2);
    });
    for(let i=0;i<3;i++)paint(g,axisAlpha[i]*plane,()=>{
      dot(g,...ticks[i],10,'#111');
      dot(g,...ticks[i],7,colors[i]);
    });
    paint(g,step(1.18,1.59),()=>{
      dot(g,...p,20,'#111');
      dot(g,...p,15,gold);
    });
  }
  return {draw,beats};
})();
