"use strict";
window.BikeHolds=(()=>{
const D=window.OsloDraw,{P}=D,June=[0,1],July=[2,3];
const ARCH=['Oslo City Bike\nHistorical release and field definitions','https://oslobysykkel.no/en/open-data/historical'];
const JUN=['Oslo City Bike\nJune 2024 source CSV','https://data.urbansharing.com/oslobysykkel.no/trips/v1/2024/06.csv'];
const JUL=['Oslo City Bike\nJuly 2024 source CSV','https://data.urbansharing.com/oslobysykkel.no/trips/v1/2024/07.csv'];
const REPRO=['Reproduce these four ledgers\nSource byte pins and exact counting procedure','reproduce.html'];
const NLOD=['Norwegian Licence for Open Government Data 2.0\n§5 Attribution','https://data.norge.no/nlod/en/2.0#5-attribution'];
const CECC=['Ceccarelli et al. (2023)\nAlgorithms 16, §3.1 and Fig. 1','https://doi.org/10.3390/a16070351'];
const STATUS=['Oslo City Bike\nSeparate bike/dock availability feed','https://oslobysykkel.no/en/open-data/realtime#availability'];
const SCH=['Schuijbroek, Hampshire & van Hoeve (2017)\nSection 3.2, pp. 5–8','https://www.contrib.andrew.cmu.edu/~vanhoeve/papers/bike_sharing_final_draft_EJOR.pdf#page=6'];
const LIANG=['Liang et al. (2024)\nAppendix A, Eq. A.1–A.7','https://www.econstor.eu/bitstream/10419/325218/1/1916694551.pdf#page=16'];
const NOTES=["Same number of bikes, different day","Two local calendars","Equal totals","Zero at close","Put order back","Read a bin","Two paths, one finish","Eight-slot model","June 5 with four","Commit four on June 19","The first impossible departure","The arithmetic after stop","Slide the opening count","Seven works on June 19","Seven stops on June 5","The floor","The ceiling","June 19 opening choices","Both June opening sets","One opening?","The gap","More docks","First shared rack?","Just touches","Mornings may differ?","Two different lifts","Compare the rules","Two different witnesses","One spare either way?","Two extra docks","General reserve","Try a reserve","July, unmarked","Four exact marks","Commit at five","Five misses","Choose the setting","Six and three","Which rule survives?","Two capacities","What the archive cannot tell us","Return to the recorded days"];
const PT={
3:['What do these totals establish?',['Same change at close','Same path','Same opening works']],
10:['What happens if we open with four?',['Fits the replay','A departure stops it','A return stops it']],
20:['One opening for both days?',['Yes','No']],
23:['Smallest rack for one opening?',['10 docks','11 docks','12 docks']],
25:['If opening counts can differ?',['7 docks','11 docks','14 docks']],
29:['One bike and one free dock spare?',['12 docks','13 docks','14 docks']],
35:['Same opening at five docks?',['1 bike','3 bikes','No shared count']],
37:['Smallest rack with one shared opening?',['5 docks, 3 bikes','6 docks, 2 bikes','6 docks, 3 bikes','7 docks, 3 bikes']],
39:['Smallest racks: different / same opening?',['4 / 6 docks','4 / 4 docks','5 / 6 docks']]
};
const PTs={
 6:{min:1,max:D.caseData[0].occupied.length,v:3,label:'Recorded 15-minute bin'},
 13:{min:0,max:8,v:4,label:'Opening bikes for both days'},
 22:{min:7,max:10,v:8,label:'Virtual rack capacity'},
 32:{min:0,max:3,v:1,label:'Required spare bikes and spare docks'}
};
const R={9:[0,8,4],11:[1,8,4],14:[1,8,7],15:[0,8,7]};
const title=(s,i,z=49)=>s.txt('question',PT[i][0],640,91,z,P.ink,'middle',600);
function message(s,k,t,x=640,y=639,z=35,col=P.ink){s.txt(k,t,x,y,z,col,'middle',600)}
function rel(s,ds,{head=null,level=false,below=false,near=false,select=null,foot=null,finalNet=false,geom=null}={}){
 const bx=geom??(ds[0]===2?{l:-4,h:4,ticks:[-3,-2,-1,0,1,2,3]}:{l:-8,h:5,ticks:[-7,-4,0,4]});
 const ax=D.axis(s,'relative',{...bx,y0:head?167:139,y1:536,axisLabel:'Change from opening (bikes)'});
 if(head)message(s,'question',head,640,88,46);
 D.datekeys(s,ds,ds.length===2?835:950,head?126:100);
 for(const d of ds)D.dig(s,d,ax);
 if(level){
  for(const d of ds){
   const lo=D.low(d),hi=D.high(d);
   if(ds[0]===2){
    D.mark(s,d,ax,D.span(d,lo),lo,{dy:lo===-3?-24:35,dx:lo===-1?-7:1,c:D.color(d),type:'lo'});
    D.mark(s,d,ax,D.span(d,hi),hi,{dy:hi===3?-23:36,dx:hi===3?5:60,c:D.color(d),type:'hi'});
   } else{
    D.mark(s,d,ax,D.span(d,d===0?hi:lo),d===0?hi:lo,{dy:d===0?-24:43,dx:d===0?24:-9,c:P.gold,type:'far'});
   }
  }
 }
 if(finalNet){
  const net=D.caseData[ds[0]].net;
  s.txt('closing-net',D.fmt(net)+' at 24:00',ax.x1,633,34,P.ink,'end',600);
 }
 if(foot)message(s,'explain',foot,640,650,27,P.muted);
 return ax;
}
function setupRack(s,c,b,map={},words=null,{y=114,only=false}={}){
 s.txt('rack-cap',c+' virtual docks',89,y-31,32,P.ink,'start',600);
 if(words)s.txt('opening-s','Open with '+b+' bikes',89,y+29,33,P.ink,'start',600);
 D.rack(s,'shared-rack',{x:526,y,w:646,c,n:b,...map});
}
function stock(s,ds,{c=8,b=4,selected=null,probe=null,unlimited=false,guard=0,replay=1,map={},ignoreStart=false,head=false,arithmetic=false}={}){
 const solo=ds.length===1,focus=solo?ds[0]:ds[1];
 const o=(i)=>map[i]??b;
 const fail=solo?D.failed(focus,c,o(focus)):-1;
 const last=fail>=0?fail+1:96;
 const plotted=selected===null?96:clamp(Math.round(last*replay),0,last);
 const stopped=!unlimited&&selected!==null&&fail>=0&&plotted>fail;
 const visible=stopped?fail:plotted;
 const state=selected===null?b:o(focus)+(visible?D.bins(focus)[visible-1][2]:0);
 if(head)title(s,probe);
 setupRack(s,c,ignoreStart?b:state,{d:focus,guard,ghost:unlimited},selected===null&&!head||head,{y:head?174:86});
 const y0=head?294:205, y1=head?514:531;
 const domain={l:arithmetic?-8:unlimited?Math.min(-4,b+D.low(focus)-1):-2,h:Math.max(10,c+2),ticks:arithmetic?[-7,-4,0,c]:unlimited?[-3,0,4,c]:guard>0?[]:[0,c],quiet:true};
 const freeY=v=>y1-(v-domain.l)/(domain.h-domain.l)*(y1-y0);
 const vx={x0:188,x1:1158,y:freeY};
 D.zone(s,'okay',vx,guard,c-guard);
 const ax=D.axis(s,'stock',{...domain,x0:vx.x0,x1:vx.x1,y0,y1,axisLabel:unlimited||arithmetic?'Opening + recorded change (bikes)':'Virtual stock (bikes)'});
 D.datekeys(s,ds,ds.length===2?815:986,y0-39);
 if(guard>0){
  for(const q of [guard,c-guard]){
   const cy=ax.y(q);
   s.line('inside-guard'+q,ax.x0,cy,ax.x1,cy,P.gold,1.8,{'stroke-dasharray':'5 8','opacity':.65});
   s.txt('reserve-number'+q,q,ax.x0-22,cy+9,24,P.gold,'end');
  }
 }
 for(const d of ds){
  if(selected!==null){
   const [x,y]=D.dig(s,d,ax,{shift:o(d),end:visible});
   if(!stopped)s.dot('playhead',x,y,7,P.gold);
  } else D.dig(s,d,ax,{shift:o(d),fade:head?.9:1});
 }
 if(selected===null&&!head&&!unlimited){
  for(const d of ds){
   const diff=[
     [D.low(d),D.color(d),'lo'],
     [D.high(d),D.color(d),'hi']
   ];
   for(const [v,col,key] of diff){
    if((v===0&&!guard)|| (o(d)+v>=guard&&o(d)+v<=c-guard&&v!==-7&&v!==4&&ds[0]!==2))continue;
    D.mark(s,d,ax,D.span(d,v),v,{shift:o(d),text:String(o(d)+v),dy:key==='lo'?31:-23,dx:key==='lo'?-13:18,c:o(d)+v<guard||o(d)+v>c-guard?P.red:col,type:key});
   }
  }
 }
 if(stopped){
   const p=D.bins(focus)[fail],
     out=o(focus)+p[3]<0?-1:c+1,
     w=o(focus)+(fail?D.bins(focus)[fail-1][2]:0),
     x=ax.x(fail+.5), u=ax.y(w);
   s.box('stop-bin',ax.x(fail),Math.min(u,ax.y(out))-9,ax.x(fail+1)-ax.x(fail),Math.abs(u-ax.y(out))+18,P.red,'none',2,{opacity:.32});
   s.arrow('impossible',x,u,x,ax.y(out),P.red,4,8);
   s.dot('impossible-last',x,ax.y(out),5,P.red);
   s.txt('attempted-val',out,x+41,ax.y(out)+9,31,P.red,'middle',600);
   message(s,'stop-description','Replay stops '+D.clock(fail)+'–'+D.clock(fail+1),640,647,34,P.red);
 }
 if(selected!==null&&!stopped&&replay>=1){
  const v=focus===0?D.high(focus):D.low(focus);
  D.mark(s,focus,ax,D.span(focus,v),v,{shift:o(focus),text:String(o(focus)+v),dy:focus===0?-25:36,c:P.gold,type:'witness'});
  const q=D.span(focus,v);
  message(s,'replay-witness',D.clock(q)+'–'+D.clock(q+1),640,652,31,P.gold);
 }
 return ax;
}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function ledgerBin(s,k){
 const d=0,q=D.caseData[d].occupied[k-1];
 const p=D.bins(d)[q];
 const a=D.axis(s,'single',{l:-.5,h:4.5,ticks:[0,1,2,3,4],y0:177,y1:513});
 D.datekeys(s,[d],1000,112);
 D.dig(s,d,a,{end:q+1});
 const cy=a.y(p[2]),u=a.x(q+1),x=a.x(q);
 s.box('bin-highlight',x,a.y1-8,Math.max(3,u-x),20,P.gold,'none',2,{opacity:.22});
 s.dot('spot',u,cy,8,P.gold);
 s.txt('q-col',D.clock(q)+'–'+D.clock(q+1),384,630,35,P.ink,'middle',600);
 s.txt('q-delta','+'+p[1]+'  −'+p[0],657,630,32,P.ink,'middle');
 s.txt('q-close',D.fmt(p[2])+' at close',947,630,35,P.gold,'middle',600);
 s.txt('q-legend','Dot: bin close   Band: within-bin range',658,681,25,P.muted,'middle');
}
function limit(s,kind){
 const d=1,lo=D.low(d),hi=D.high(d),upper=kind==='upper';
 const a=D.axis(s,'translation',{l:-8,h:5,ticks:[-7,-4,0,4],y0:124,y1:544});
 D.datekeys(s,[d],1000,84);
 D.dig(s,d,a);
 D.mark(s,d,a,D.span(d,upper?hi:lo),upper?hi:lo,{dy:upper?-27:38,dx:upper?25:-18,c:P.gold,type:'extreme'});
 return {math:upper?String.raw`s+0\le 8 \quad\Rightarrow\quad s\le 8`:String.raw`s+(-7)\ge 0 \quad\Rightarrow\quad s\ge 7`,eqY:650};
}
function widths(s,ds,{head=null,adaptive=false,both=false,phase=0}={}){
 const x0=233,x1=1158,lo=ds[0]===0?-7:-3,hi=ds[0]===0?4:3;
 const x=v=>x0+(x1-x0)*(v-lo)/(hi-lo);
 const ph=both?455:521;
 if(head)message(s,'question',head,640,84,47);
 else s.txt('axis-title',adaptive?'Virtual stock (bikes)':'Change from opening (bikes)',89,100,34,P.ink,'start',600);
 const max=adaptive?(ds[0]===0?7:4):hi, min=adaptive?0:lo;
 const y=numberAxes(s,x,min,max,ph);
 if(head)message(s,'width-unit','Change from opening (bikes)',690,626,29,P.muted);
 const useX=adaptive?(v=>x0+(x1-x0)*(v/max)):x;
 for(const [j,d] of ds.entries()){
  const ay=211+j*132,c=D.color(d),a=D.low(d),b=D.high(d),c0=adaptive?0:a,c1=adaptive?b-a:b;
  s.txt('span-name'+d,D.label(d),79,ay+11,30,c,'start',600);
  s.line('span-base'+d,useX(min),ay,useX(max),ay,P.minor,2.6);
  s.bracket('range-bar'+d,useX(c0),useX(c1),ay,c,10);
  s.dot('span-hit-a'+d,useX(c0),ay,5.7,c);
  s.dot('span-hit-b'+d,useX(c1),ay,5.7,c);
  s.txt('bound-a'+d,(both&&d===ds[0]?'m = ':'')+D.fmt(c0).replace('+',adaptive?'':'+'),useX(c0),ay-33,36,c,'middle',600);
  s.txt('bound-b'+d,(both&&d===ds[0]?'M = ':'')+D.fmt(c1).replace('+',adaptive?'':'+'),useX(c1),ay-33,36,c,'middle',600);
  if(adaptive)s.txt('opens'+d,'Open with '+(-a),useX(c0)+19,ay+47,27,P.ink,'start');
 }
 if(both){
  s.bracket('outer-range',x(lo),x(hi),419,P.gold,8);
 }
 function numberAxes(s,x,min,max,y){
  const n=adaptive?(v=>x0+(x1-x0)*(v/(ds[0]===0?7:4))):x;
  s.line('span-line',n(min),y,n(max),y,P.line,2.7);
  for(let i=min;i<=max;i++){
   const y0=y+((i===0)?-12:-7);s.line('span-tick'+i,n(i),y0,n(i),y+11,P.line,1.8);
   s.txt('span-tick-value'+i,adaptive?String(i):D.fmt(i),n(i),y+44,24,P.muted,'middle');
  }
  return y;
 }
}
function adaptiveCompare(s,ds){
 const sep=D.flexible(ds),one=D.fixed(ds), left=151,w=892,z=w/one;
 s.txt('compare-key-sep','Different openings',left,195,37,P.ink,'start',600);
 s.txt('compare-key-same','Same opening',left,402,37,P.ink,'start',600);
 for(const [n,y,k,c] of [[sep,240,'sep',P.teal],[one,445,'same',P.gold]]){
  for(let i=0;i<n;i++)s.box('cap-'+k+i,left+i*z,y,z-8,63,'#232928',c,5,{'stroke-width':2.5});
  s.txt('size-'+k,n+' docks',left+n*z+30,y+43,38,c,'start',600);
 }
 s.txt('starts-sep','3 bikes on Jul 19    1 on Jul 25',left,340,31,P.ink,'start');
 s.txt('starts-same','3 bikes each day',left,545,31,P.ink,'start');
}
function scope(s){
 D.ribbon(s,June,{summary:false,footer:false});
 s.txt('scope-only','Only eligible completed trips are logged.',640,118,50,P.ink,'middle',600);
 s.txt('scope-limit','It does not identify actual stock.',640,622,44,P.ink,'middle',600);
}
function draw(n,{v,replay=1}={}){
 const s=D.builder();let math=null,eqY=null,a11y=NOTES[n-1];
 if(n===1)D.ring(s);
 else if(n===2)D.ribbon(s,June,{select:true});
 else if(n===3){D.receipts(s,June);title(s,n);}
 else if(n===4){D.receipts(s,June,12);s.txt('finish','Change at close',1093,196,25,P.muted,'middle',600);}
 else if(n===5)D.ribbon(s,June,{signs:true,select:true});
 else if(n===6)ledgerBin(s,v??PTs[n].v);
 else if(n===7)rel(s,June,{finalNet:true});
 else if(n===8){
  setupRack(s,8,4,{y:134,d:0},true,{y:134});
  s.bracket('full-length',630,1038,234,P.muted,7);
  message(s,'model','Replay each day from the same opening.',642,500,48,P.ink);
  D.datekeys(s,June,480,580);
 }
 else if(n===9||n===11||n===14||n===15){
  const [d,c,b]=R[n];
  stock(s,[d],{c,b,selected:d,replay});
 }
 else if(n===10){
  const ax=rel(s,[1],{head:PT[n][0],geom:{l:-8,h:1,ticks:[-7,-4,0]}});
  message(s,'rack-condition','8 virtual docks',640,643,37,P.muted);
 }
 else if(n===12){
  stock(s,[1],{c:8,b:4,unlimited:true});
  message(s,'unfit-explanation','The ledger is not an inventory reading.',640,646,34,P.ink);
 }
 else if(n===13){
  const opening=v??PTs[n].v;stock(s,June,{c:8,b:opening,arithmetic:true});
  message(s,'swept-opening','Opening bikes: '+opening,640,642,41,P.gold);
 }
 else if(n===16||n===17)({math,eqY}=limit(s,n===17?'upper':'lower'));
 else if(n===18)D.pool(s,June,{cap:8,only:1,max:10});
 else if(n===19)D.pool(s,June,{cap:8,max:10});
 else if(n===20)D.pool(s,June,{cap:8,question:PT[n][0],max:10});
 else if(n===21)D.pool(s,June,{cap:8,witness:true,max:10});
 else if(n===22)D.pool(s,June,{cap:v??PTs[n].v,witness:true,max:12});
 else if(n===23){D.pool(s,June,{cap:10,max:12,question:PT[n][0]});s.txt('cap-current','10 virtual docks',90,152,27,P.muted);}
 else if(n===24)D.pool(s,June,{cap:D.fixed(June),max:12,shared:true});
 else if(n===25)widths(s,June,{head:PT[n][0]});
 else if(n===26){widths(s,June,{adaptive:true});message(s,'minC','7 virtual docks',640,656,45,P.gold);}
 else if(n===27){
  widths(s,June,{both:true});
  math=String.raw`\begin{aligned}C_{\text{different openings}}&=\max_d(M_d-m_d)\\C_{\text{same opening}}&=\max_d M_d-\min_d m_d\end{aligned}`;
  eqY=606;
 }
 else if(n===28)rel(s,June,{level:true,foot:'Different days supply the two bounds.'});
 else if(n===29)stock(s,June,{c:D.fixed(June),b:7,head:true,probe:n});
 else if(n===30)stock(s,June,{c:D.fixed(June,1),b:8,guard:1});
 else if(n===31){
  widths(s,June,{both:true});
  math=String.raw`C_{\text{same opening, spare }g}=\max_d M_d-\min_d m_d+2g`;eqY=605;
 }
 else if(n===32){
  const g=v??PTs[n].v;stock(s,June,{c:D.fixed(June,g),b:7+g,guard:g});
  message(s,'guard-choice',g+' spare each way',640,650,43,P.gold);
 }
 else if(n===33)rel(s,July,{finalNet:true,foot:'Suhms gate #451'});
 else if(n===34)rel(s,July,{level:true,finalNet:true});
 else if(n===35)rel(s,July,{head:PT[n][0],level:true});
 else if(n===36)D.pool(s,July,{cap:5,max:7,witness:true});
 else if(n===37){D.pool(s,July,{cap:5,max:7,question:PT[n][0]});s.txt('cap-current','5 virtual docks',90,151,27,P.muted);}
 else if(n===38){D.pool(s,July,{cap:D.fixed(July),max:7,shared:true});}
 else if(n===39)widths(s,July,{head:PT[n][0]});
 else if(n===40)adaptiveCompare(s,July);
 else if(n===41)scope(s);
 else if(n===42)rel(s,June,{level:true,foot:'One opening has to fit the whole path.'});
 return {m:s.m,math,eqY,a11y};
}
const cites=NOTES.map((_,i)=>({sources:i===0?[ARCH,JUN,REPRO,NLOD]:i===16?[CECC]:i===32?[JUL]:i===40?[STATUS,SCH,LIANG]:[]}));
const aS={
 1:'A clock diagram of archived quarter-hour endpoint bins from two Oslo days.',
 2:'Two rows show occupied 15-minute bins across the same local-day axis, from midnight to midnight.',
 4:'Each day closes with the same number of returns and departures; its net change is zero.',
 5:'A return adds one and a departure subtracts one in the cumulative ledger.',
 6:'The dot at the bin’s right boundary is the closing change. The band gives the exact minimum and maximum within that 15-minute bin.',
 7:'Different changes during the day, but same change at midnight.',
 11:'The hypothetical June 19 replay with four opening bikes stops in the 08:00 to 08:15 bin.',
 15:'The hypothetical June 5 replay with seven opening bikes stops in the 19:15 to 19:30 bin.',
 21:'No shared opening count at a virtual eight-dock rack.',
 24:'Eleven virtual docks permit exactly one opening count: seven.',
 26:'With different opening counts, seven virtual docks are enough for both selected June days.',
 38:'At six virtual docks, three opening bikes is the first setting that fits both selected July replays.',
 40:'For July: four docks with openings three and one, versus six docks with opening three both times.',
 41:'The records do not identify real opening inventory, working dock count, unrecorded requests, or staff moves.'
};
return {draw,NOTES,PT,PTs,R,refs:TalkSources.collect(cites),aS};
})();
