(() => {
  const R=String.raw;
  function add(svg,tag,attrs,text){
    const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));
    if(text)n.textContent=text;
    svg.append(n);return n;
  }
  function picture(s,href,x,y,w,h,fit='xMidYMid meet'){return add(s,'image',{href:'media/'+href,x,y,width:w,height:h,preserveAspectRatio:fit});}
  function caption(s,x,y,text,size=19){return add(s,'text',{x,y,fill:'#eeeae0','font-size':size,'text-anchor':'middle'},text);}
  function microwave(s,w,h){
    picture(s,'wmap-nine-year-sky.webp',0,10,w,h-57);
    caption(s,w/2,h-12,'WMAP  ·  microwave temperature fluctuations',w<540?14:20);
  }
  function nova(s,w,h,stage){
    const side=Math.min(w,h-56),x=(w-side)/2,y=(h-side-46)/2;
    const names=['uds10wil-host.jpg','uds10wil-discovery.jpg','uds10wil-difference.jpg'];
    picture(s,names[stage],x,y,side,side);
    const labels=['Host after fading  ·  2 Dec 2011','Discovery exposure  ·  30 Dec 2010','Host subtracted  ·  SN UDS10Wil'];
    caption(s,w/2,y+side+29,labels[stage],w<550?16:22);
  }
  function novaComparison(svg,w,h,p){
    const narrow=w<650, t=Math.max(0,Math.min(1,p/.58)), move=t*t*(3-2*t);
    const startSide=Math.min(w,h-56), side=startSide+(Math.min(narrow?w*.57:w*.34,h*(narrow?.34:.60))-startSide)*move;
    const cx=w*(.5+(narrow?0:-.285)*move);
    const cy=(h-46)/2+((narrow?h*.185:h*.39)-(h-46)/2)*move;
    picture(svg,'uds10wil-difference.jpg',cx-side/2,cy-side/2,side,side);
    caption(svg,cx,cy+side/2+29,'Host subtracted  ·  SN UDS10Wil',w<550?16:22);
    const rail=document.getElementById('rail');
    rail.style.setProperty('--evidence-opacity',Math.max(0,Math.min(1,(p-1.15)/.65)));
    const reveal=Math.max(0,Math.min(1,(p-.60)/.35));if(!reveal)return;
    const g=add(svg,'g',{opacity:reveal}), font=narrow?16:Math.min(23,w/49);
    const l=narrow?26:w*.49,r=w-(narrow?26:40), top=narrow?h*.46:h*.26;
    const Y=top+(narrow?64:80), axis=Y+(narrow?100:132);
    const X=m=>l+(r-l)*(m-25.6)/1.2;
    const text=(x,y,str,size,color,anchor='start')=>add(g,'text',{x,y,'font-size':size,fill:color,'text-anchor':anchor},str);
    const line=(x1,y1,x2,y2,color,width=1,dash='')=>add(g,'line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-dasharray':dash});
    text(l,top,'Corrected apparent magnitude',font,'#eeece6');
    text(l,top+font*1.28,'SN UDS10Wil   ·   z = 1.914',font*.84,'#b4b8b8');
    line(X(26.46),Y-13,X(26.46),axis,'#74d7c5',2,'5 4');
    const gold='#ffc77a';
    line(X(25.76),Y,X(26.54),Y,gold,3);
    for(const m of [25.76,26.54])line(X(m),Y-7,X(m),Y+7,gold,2);
    add(g,'circle',{cx:X(26.15),cy:Y,r:6,fill:gold});
    text(l,Y+font*1.7,'Light-curve fit   26.15 ± 0.39',font*.92,gold);
    text(X(26.46)-8,axis-font*.8,'ΛCDM   26.46',font*.90,'#74d7c5','end');
    line(l,axis,r,axis,'#999');
    for(const m of [25.6,26,26.4,26.8]){
      line(X(m),axis,X(m),axis+5,'#999');
      text(X(m),axis+font*1.25,m.toFixed(1),font*.77,'#c6c3bc','middle');
    }
  }
  window.returnToCluster=(svg,w,h)=>picture(svg,'m4-zoom-marked.jpg',0,0,w,h);
  window.radiationFieldScenes=[
    {key:'microwave-sky',title:'What happened to the photons?',full:true,still:true,draw:microwave},
    {key:'cosmic-thermometer',title:'Use a molecular cloud as a thermometer',tex:R`\begin{gathered}T(z)=T_0(1+z),\quad z=0.89\\ T_{\rm predicted}=5.14\ {\rm K}\\ T_{\rm measured}=5.08\pm0.10\ {\rm K}\end{gathered}`,claim:['redshift warms','visible CMB'],draw:microwave}
  ];
  window.supernovaScenes=[
    {key:'nova-template',title:'Can the same expansion history predict a distance?',full:true,still:true,draw:(s,w,h)=>nova(s,w,h,0)},
    {key:'nova-discovery',title:'Find the transient',full:true,still:true,draw:(s,w,h)=>nova(s,w,h,1)},
    {key:'nova-residual',title:'Isolate the supernova',full:true,track:'nova',phase:0,draw:novaComparison},
    {key:'nova-comparison',title:'Compare the measured light curve with the distance prediction',full:true,track:'nova',phase:1,
      draw:novaComparison},
    {key:'nova-distance',title:'Relate the magnitude comparison to the expansion history',full:true,track:'nova',phase:2,
      tex:R`d_L(z)=(1+z)c\!\int_0^z\!\frac{\mathrm dz'}{H(z')}`,
      draw:novaComparison}
  ];
})();
