(function(root,factory){
 const n=typeof module!=='undefined'&&module.exports;
 const x=n?factory(require('./model.js'),require('./paper.js')):factory(root.Reel,root.Paper);
 if(n)module.exports=x;else root.Festival=x;
})(typeof window==='undefined'?globalThis:window,(R,Paper)=>{
 'use strict';
 const {C}=Paper, {films:F,presets:P}=R;
 const names = key=>R.list(key);
 const digit = x=>String(x).padStart(2,'0');
 const filmKeys='MRPK';
 const keyFirst = R.cases(1),keyAlt=R.cases(1,R.other), keySecond=R.cases(2);
 const cube=keySecond.filter(z=>!z.key.includes('P'));
 const init=()=>({votes:{},compare:0,serial:15,added:0,one:2,pick:-1,order:0,chips:5,triplet:'---',activeRow:0});
 const clone=s=>({...s,votes:{...s.votes}});
 const stateKey=(n,s)=>({
  14:'compare',16:'serial',18:'added',19:'one',20:'one',23:'pick',24:'pick',
  25:'order',31:'chips',42:'triplet'
 })[n]||'vote'+n;
 function modify(s,id,v){
   const out=clone(s);
   if(id.startsWith('vote'))out.votes[id.slice(4)]=v;
   else if(id.startsWith('slot')){
     out.activeRow=+id.slice(4);const parts=[...s.triplet];parts[out.activeRow]='-MRP'[v];out.triplet=parts.join('');
   }else out[id]=v;
   return out;
 }
 function scene(n,s){
   const a=new Map();
   function add(id,kind,x,y,props={}){
     if(a.has(id))throw Error('duplicate '+n+' '+id);
     a.set(id,{id,kind,x,y,w:0,h:0,rot:0,z:0,alpha:1,...props});
   }
   const t=(id,text,x,y,size=36,color=C.ink,align='left',weight=400,max=1500,z=4)=>add(id,'text',x,y,{text:String(text),size,color,align,weight,max,z});
   const center=(id,text,x,y,size=36,c=C.ink,w=400,max=1480)=>t(id,text,x,y,size,c,'center',w,max);
   const head=(msg,size=54)=>t('head',msg,88,82,size,C.ink,'left',600,1440);
   const sub=(msg,y=152,c=C.muted,size=34)=>t('sub',msg,91,y,size,c,'left',400,1434);
   const line=(id,x,y,u,v,color=C.rule,weight=2,dash=[],z=0)=>add(id,'line',x,y,{w:u-x,h:v-y,color,weight,dash,dashKey:dash.join(','),z});
   const rect=(id,x,y,w,h,fill,line=null,radius=0,weight=2,z=0)=>add(id,'box',x,y,{w,h,fill,line,radius,weight,z});
   const icon=(id,k,x,y,w,color=C.teal,z=2)=>add(id,'icon',x,y,{w,h:w,color,film:k,z});
   const dot=(id,x,y,w,fill,line=null,weight=2,z=2)=>add(id,'dot',x,y,{w,h:w,fill,line,weight,z});
   const arr=(id,x,y,u,v,color=C.muted,weight=3,dash=[])=>add(id,'arrow',x,y,{w:u-x,h:v-y,color,weight,dash,z:1});
   const xout=(id,x,y,w=90,h=60)=>add(id,'cross',x,y,{w,h,color:C.red,weight:5,z:7});
   const tag=(id,serial,card,x,y,w,props={})=>add(id,'ticket',x,y,{serial,card,w,h:w*.358,z:serial===15?6:3,texture:0,gold:serial===15,...props});
   const ballot=(i,x,y,w,props={})=>tag('b'+i,i,R.first[i-1],x,y,w,props);
   const eq=(id,tex,x,y,size=45,color=C.ink,max=1430)=>add(id,'formula',x,y,{tex,size,color,max,z:9});
   function buttons(id,labels,sel,x,y,width,size=31,numbered=true){
     const gap=18, w=(width-(labels.length-1)*gap)/labels.length;
     labels.forEach((label,i)=>add('button-'+id+i,'button',x+i*(w+gap)+w/2,y,{label,w,h:74,size,picked:i===sel,num:numbered?i+1:null,action:id,value:i,z:10,aria:label}));
   }
   const vote=(labels,x=90,y=743,w=1140)=>buttons('vote'+n,labels,s.votes[n],x,y,w);
   const slider=(field,min,max,x,y,w,aria)=>add('slider-'+field,'slider',x,y,{w,h:54,action:field,min,max,value:s[field],aria,z:10});
   const ticketRoute=(id,serial,linkKeys,x,y,step,bold=false)=>{
     const col=bold?C.gold:C.teal;
     linkKeys.forEach((k,j)=>{
       const h=x+j*step,c=k==='X'?C.red:col;icon(id+'i'+j,k,h,y,65,c);
       center(id+'n'+j,F[k],h,y+62,30,c,600);
       if(j)arr(id+'a'+j,h-step+52,y,h-55,y,C.muted,3);
     });
   };
   function board(set,r,opts={}){
     const data=set.rounds[r-1],space=opts.step||86, y0=opts.y||210, pitch=opts.pitch||98, start=opts.start||403;
     const ks=opts.rows||'MRPKX';
     for(const [j,k]of [...ks].entries()){
       const y=y0+j*pitch,dead=k!=='X'&&!data.live.includes(k), tray=k==='X';
       const col=tray?C.red:dead?'#777a75':opts.winner===k?C.gold:C.teal;
       icon('lane-i'+k,k,121,y,52,col);
       t('lane-n'+k,F[k],166,y,34,dead?'#9d9b97':col,'left',600,180);
       if(dead)line('gone'+k,162,y,162+({P:90,K:81,R:72,M:91}[k]),y,C.red,3,[],8);
       line('lane'+k,start-29,y,start+space*(opts.len||10)-31,y,tray?'#734d42':'#3f4643',2,tray?[6,8]:[]);
       // Keep earlier occupants in place. New transfers join the right end of the row.
       const entered=id=>set.rounds.findIndex(q=>q.owners[id-1]===k);
       data.groups[k].slice().sort((a,b)=>entered(a)-entered(b)||a-b).forEach((id,idx)=>{
         const x=start+idx*space,card=set.ballots[id-1];
         tag((opts.prefix||'b')+id,id,card,x,y,space-13,{h:opts.stubH||54, color:tray?'#e1a28a':C.teal,gold:opts.gold!==undefined?opts.gold===id:id===15,focus:(opts.ring||[]).includes(id),z:(id===15?6:3)});
       });
       if(!dead)t('lane-v'+k,data.tally[k],opts.totalX||1328,y,44,tray?C.red:col,'right',600,80);
     }
     if(opts.trayRule!==false&&ks.includes('X'))line('tray-rule',92,y0+(ks.length-1.5)*pitch,(opts.totalX||1313),y0+(ks.length-1.5)*pitch,C.rule,2,[5,8]);
   }
   function profile(blocks, y=249, h=110){
     for(const [j,[m,key]]of blocks.entries()){
       const yy=y+j*h, base=blocks.slice(0,j).reduce((sum,item)=>sum+item[0],0);
       t('profile-n'+j,m+' tickets',112,yy,36,C.muted,'left',400,247);
       for(let i=0;i<m;i++)tag((n===44?'f':'d')+(base+i+1),base+i+1,key,361+i*69,yy,59,{h:50,gold:false,color:j===3?C.gold:C.teal});
       [...key].forEach((k,l)=>{
         const xx=855+l*380;
         icon('profile-i'+j+l,k,xx,yy,65,j===3?C.gold:C.teal);t('profile-f'+j+l,F[k],xx+53,yy,39,C.ink,'left',600);
         if(l)arr('profile-a'+j+l,xx-180,yy,xx-68,yy);
       });
       if(j<blocks.length-1)line('profile-rule'+j,104,yy+h*.5,1464,yy+h*.5,C.rule);
     }
   }
   function readout(name,x,y,total,m,style='active'){
     const gap=65,half=x+gap*(total-1)/2,teal=style==='active';
     t(name+'which',teal?'Active tickets':'All tickets',104,y,34,teal?C.teal:C.pink,'left',600);
     for(let j=0;j<total;j++){
       const xx=x+gap*j;
       const serial=[...P.first.final.groups.M,...P.first.final.groups.R,...P.first.final.groups.X][j];
       tag(name==='measure'?'b'+serial:'all'+serial,serial,R.first[serial-1],xx,y,55,{serial:'',color:j<m?'#225049':j>=13?'#4b2c24':'#323535',h:63,gold:false,z:1});
       if(j<m)icon(name+'fill'+j,'M',xx,y,40,C.teal);
       else if(j>=13)icon(name+'fill'+j,'X',xx,y,36,C.red);
       else icon(name+'fill'+j,'R',xx,y,36,C.muted);
     }
     line(name+'half',half,y-61,half,y+57,C.gold,3,[7,5],8);
     center(name+'hlab','Half',half,y-88,30,C.gold,600);
   }
   if(n<=4||n===46){
     if(n===1){
       add('cinema','titleArt',0,0,{z:-2});t('cover1','Ballot',98,373,119,C.ink,'left',600,530);t('cover2','exhaustion',98,503,119,C.ink,'left',600,624);
       ballot(15,1114,422,675,{rot:-.182,texture:1,cover:true});return a;
     }
     const finish=n===46;
     head(finish?'What did ticket 15 actually say?':n===2?'One screening. Four films.':n===3?'Both films are still in. Where does this vote count?':'One ticket counts for one film at a time.',n===3?49:54);
     if(n===2)sub('Each member lists one to four films in order, with no repeats.');
     if(n===3)sub('Read the ranking from left to right.');
     if(n===4)sub('Read from the start and use the first film still in.');
     const yy=finish?300:365;
     ballot(15,800,yy,710,{texture:.18});
     center('gold-K','1   Kites',617,yy+175,40,n===4?C.gold:C.ink,600);
     center('gold-P','2   Peaks',875,yy+175,40,n===4?C.muted:C.ink,600);
     if(n===2) {
       [...filmKeys].forEach((k,i)=>{const x=290+i*340;icon('roster'+k,k,x,700,74,C.teal);t('film'+k,F[k],x+54,700,35)});
     }else if(n===3)vote(['Kites','Peaks','Split it'],322,725,954);
     else if(n===4){
       line('spotlight',536,576,698,576,C.gold,5);
       icon('lane-iK','K',583,697,72,C.teal);t('lane-nK','Kites',638,697,42,C.teal,'left',600);t('lane-vK','1 vote',853,697,42,C.gold,'left',600);
     }else {
       ticketRoute('closing',15,['K','P','X'],477,608,320,true);
       center('last','A blank records no further choice.',800,782,45,C.ink,600);
     }
     return a;
   }
   if(n===5||n===7||n===8||n===11||n===12||n===13){
     const r=n<8?1:n===8?2:3,round=P.first.rounds[r-1];
     head({5:'Fifteen tickets. Which film leads?',7:'Nobody has eight. Which film leaves first?',8:'Which film leaves next?',11:'Can you account for all fifteen?',12:'Does Moon win with just seven votes?',13:'Count only tickets still assigned to a film.'}[n]);
     sub(n===5?'A fictional film club chooses one short.':n<=8?'Count '+r+' of this screening.   '+round.active+' active tickets.':n===11?'Every ticket is still here.':n===12?'The rule requires more than half of all active tickets.':'');
     board(P.first,r,{y:n>=11?230:232,pitch:94,ring:n===8?[15]:[]});
     if(n===7)vote(['Moon','Reef','Peaks','Kites'],92,744,1164);
     if(n===5)t('arrive','One numbered stub per member',110,751,34,C.muted);
     if(n===8)t('goldtrace','Ticket 15: Kites to Peaks',106,744,36,C.gold);
     if(n===12)vote(['Yes','No'],89,730,570);
     if(n===13)eq('conserve','7+6=13,\\qquad 13+2=15',800,733,45);
     return a;
   }
   if(n===6){
     head('When does a single-winner instant runoff stop?');
     t('rule1','Win with more than half the active tickets.',95,213,48,C.teal,'left',600);
     eq('threshold','\\left\\lfloor\\frac{15}{2}\\right\\rfloor + 1 = 8',799,337,57);
     line('ruleline',92,452,1490,452,C.rule);
     t('rule2','Otherwise, remove one film with the fewest votes.',94,521,44);
     t('rule3','Tied for last? Remove the earliest in this pre-drawn order:',94,604,36,C.muted);
     [...R.draw].forEach((k,i)=>{
       const x=155+335*i;icon(k==='K'?'lane-iK':'lot'+k,k,x,718,62,C.teal);t('order'+k,F[k],x+52,718,40,C.ink,'left',600);
       if(i<3)arr('lotjoin'+k,x+181,718,x+262,718);
     });return a;
   }
   if(n===9||n===10){
     head(n===9?'Peaks leaves. Where do its four tickets go?':'Read past every film that has left.');
     sub('Only Moon and Reef remain. Read each row from left to right.');
     for(let j=0;j<4;j++){
       const i=j+12,key=R.first[i-1],y=259+114*j;
       ballot(i,167,y,89,{h:59});
       [...key].forEach((k,q)=>{
         const x=305+242*q,c=k==='K'||(n===10&&k==='P')?C.muted:C.ink;
         icon('mini'+i+q,k,x,y,54,c);t('mini-label'+i+q,F[k],x+43,y,32,c);
         if(q)arr('mini-arr'+i+q,x-76,y,x-43,y,C.rule);
         if(k==='K'||(n===10&&k==='P'))line('mini-out'+i+q,x-27,y+17,x+124,y-18,C.red,4,[],6);
       });
       if(n===10){
         const to=P.first.final.owners[i-1];arr('dest-'+i,1004,y,1114,y);
         t('end-'+i,F[to],1162,y,39,to==='X'?C.red:C.teal,'left',600);
       }else{
         center('question-'+i,'?',1186,y,38,C.muted,600);line('response'+i,1132,y+30,1315,y+30,C.rule);
       }
     }
     if(n===9)vote(['13 to Moon','13 to Reef','13 runs out'],89,751,1190);
     else t('traydef','Exhausted: no listed film remains.',91,748,38,C.red,'left',600);
     return a;
   }
   if(n===14||n===15){
     head(n===14?'Keep Moon at seven. What changes?':'Seven votes, two different shares.');
     if(n===14){
       sub('Choose which tickets belong in the denominator.');
       readout('measure',437,386,s.compare?13:15,7,s.compare?'active':'all');
       eq('part','\\frac{7}{'+(s.compare?13:15)+'}\\quad '+(s.compare?'\\text{of active tickets}':'\\text{of all tickets}'),800,568,47);
       buttons('compare',['All 15','Active 13'],s.compare,424,739,716);
     }else{
       readout('measure',437,256,13,7,'active');
       readout('all',437,556,15,7,'all');
       eq('active','7/13 \\approx 53.8\\%',800,367,43,C.teal);
       eq('allMath','7/15 \\approx 46.7\\%',800,666,43,C.pink);
       center('win','Moon wins a majority of the active tickets.',800,772,40,C.ink,600);
     }return a;
   }
   if(n===16){
     head('Where was this ticket in each count?');
     const num=s.serial,card=R.first[num-1];
     tag('b'+num,num,card,484,321,542,{paper:true});
     t('route-id','Ticket '+num,882,279,42,C.gold,'left',600);
     t('route-list',names(card),882,352,39,C.ink,'left',400,630);
     [425,800,1175].forEach((x,i)=>center('run'+i,'Count '+(i+1),x,493,29,C.muted));
     ticketRoute('audit',num,P.first.rounds.map(r=>r.owners[num-1]),425,580,375,true);
     slider('serial',1,15,800,726,953,'Choose a ticket number');return a;
   }
   if(n===17||n===18){
     head(n===17?'Which ticket runs out first?':'A short list can keep counting.');
     sub('Kites leaves first. Peaks leaves next.');
     for(const [i,q] of [1,15].entries()){
       const yy=298+i*239;
       const list=q===1&&n===18?['M','MR','MP'][s.added]:R.first[q-1];
       tag('b'+q,q,list,339,yy,404,{paper:true});
       center('auditText'+q,names(list),338,yy+107,31,C.ink,600);
       if(n===18){
         const run=R.count([['M','MR','MP'][s.added],...R.first.slice(1)]);
         ticketRoute('path'+q,q,run.rounds.map(r=>r.owners[q-1]),773,yy-13,274,q===15);
       }
       else {t('ask'+q,q===1?'One name':'Two names',789,yy,52,C.ink,'left',600)}
     }
     if(n===17)vote(['Ticket 1','Ticket 15','Neither'],150,747,1164);
     else{t('append','After Moon on ticket 1:',106,750,33,C.ink);buttons('added',['Stop','Reef','Peaks'],s.added,555,748,860)}
     return a;
   }
   return extra(n,s,a,{add,t,center,head,sub,line,rect,icon,dot,arr,xout,tag,ballot,eq,buttons,vote,slider,board,profile});
 }

 function extra(n,s,a,q) {
   const {add,t,center,head,sub,line,rect,icon,dot,arr,xout,tag,ballot,eq,buttons,vote,slider,board,profile}=q;
   const matrixTone=k=>k==='M'?C.teal:k==='P'?C.gold:C.pink;
   const proposed=(n===19||n===20)?R.count(R.lab1('-'+'-MR'[s.one])):null;
   function pair(set,r,x,y){
     const g=set.rounds[r-1];
     ['M','R','X'].forEach((k,j)=>{
       const c=k==='X'?C.red:matrixTone(k);
       icon('counticon'+k,k,x,y+j*87,47,c);t('countword'+k,F[k],x+39,y+j*87,35,C.ink);
       t('countnum'+k,g.tally[k],x+397,y+j*87,41,c,'right',600);
     });
     line('countRule',x-20,y+229,x+400,y+229);
     t('countactive','Active',x+38,y+282,35,C.ink);
     t('countactiven',g.active,x+397,y+282,41,C.ink,'right',600);
   }
   if(n===19||n===20){
      head(n===19?'Could one new name give Reef a majority?':'One new name, one extra active vote at most.');
      sub(n===19?'Edit a copy of ticket 15. Leave the other fourteen alone.':'Try each ending. A tie does not stop the count.');
      const card=proposed.ballots[14];
      tag('b15',15,card,444,352,594,{texture:.13});
      center('tail15',names(card),444,526,37,C.gold,600,716);
      t('opt15','Add after Peaks',94,663,32,C.muted);
      buttons('one',['Stop','Moon','Reef'],s.one,92,746,729);
      line('divider',843,221,843,787);
      t('what',n===19?'Original count':'Count in the copy',941,258,40,C.ink,'left',600);
      pair(n===19?P.first:proposed,3,957,372);
      if(n===20) t('message',proposed.rounds[2].tie?'Tie at seven.':'Moon has a majority.',935,748,36,C.gold,'left',600,540);
      return a;
   }
   if(n===21||n===22){
      head(n===21?'Ticket 15 adds Reef. Who leaves at seven apiece?':'Reef leaves. All seven of its tickets run out.',50);
      sub(n===21?'This copy uses the original draw.':'Seven active tickets remain. Moon has all seven.');
      board(P.even,n===21?3:4,{rows:'MRX',y:284,pitch:119,ring:n===21?[15]:[7,8,9,10,11,13,15]});
      if(n===21){
        t('drawLabel','Remove the earliest tied film:',110,657,36,C.muted);
        t('draw',names(R.draw),674,657,37,C.ink,'left',600,802);
        vote(['Moon','Reef'],93,755,649);
      }else eq('afterTie','7\\ \\text{active} + 8\\ \\text{exhausted} = 15',800,707,49);
      return a;
   }
   if(n>=23&&n<=26){
     const hidden=n===23,full=n===26,alternate=n===25&&s.order===1;
     const cells=alternate?keyAlt:keyFirst;
     const focus=s.pick<0?8:s.pick;
     const valid=full?'MR':'-MR', gap=full?258:183,h=full?176:129;
     head(['Can two new names make Reef win?','Which endings make Reef win?','What if the club had drawn a different order?','One Reef win in four cases. What are the odds?'][n-23],51);
     sub(['Choose a square before revealing the nine outcomes.','Choose any square to inspect the count with two films left.','The earliest tied film in the chosen order goes out.','This time both tickets must add a name.'][n-23]);
     center('xlabel','Ticket 15 adds',546,234,32,C.gold,600);
     center('ylabel','Ticket 14',142,295,31,C.ink,600);center('ylabel2','adds',142,332,31,C.ink,600);
     [...valid].forEach((k,i)=>{
       const xx=546+(i-(valid.length-1)/2)*gap, yy=542+(i-(valid.length-1)/2)*h;
       center('x'+k,F[k],xx,304,33,C.ink,600);
       center('y'+k,F[k],180,yy,34,C.ink,600);
     });
     for(const [i,e] of cells.entries()){
        const [k,l]=e.key;
        if(!valid.includes(k)||!valid.includes(l))continue;
        const x=546+(valid.indexOf(l)-(valid.length-1)/2)*gap,y=542+(valid.indexOf(k)-(valid.length-1)/2)*h;
        const chosen=n<25&&(hidden?s.pick===i:i===focus), changed=e.rounds.some(r=>r.tie);
        const c=hidden?C.ink:matrixTone(e.winner),weight=chosen?5:2;
        rect('s'+e.key,x,y,gap-12,h-13,hidden?'#191919':e.winner==='R'?'#392431':'#17302c',chosen?C.gold:hidden?C.rule:c,5,weight);
        if(!hidden){icon('cell'+e.key,e.winner,x,y-22,46,c);center('win'+e.key,F[e.winner]+(changed?'*':''),x,y+28,32,c,600)}
        else center('guess'+e.key,String(i+1),x,y,41,chosen?C.gold:C.muted,600);
        if(n<25)add('pick'+i,'hit',x,y,{w:gap-12,h:h-13,action:'pick',value:i,picked:chosen,num:i+1,aria:'Ticket 14 '+F[k]+', 15 '+F[l]+(hidden?'':'; winner '+F[e.winner])});
     }
     if(n===23){
       t('restore','Originally: 7 Moon, 6 Reef.',935,277,35,C.muted);
       ballot(14,985,386,84,{h:59});t('hold14','Peaks → Kites',1060,386,39,C.ink,'left',600);
       ballot(15,985,489,84,{h:59});t('hold15','Kites → Peaks',1060,489,39,C.gold,'left',600);
       t('stopMeans','Stop leaves a list as written.',944,608,33,C.muted);
       if(s.pick>=0)t('selection','Your pick: '+(s.pick+1),944,723,34,C.gold);
     }else if(n===24){
       pair(cells[focus],3,976,321);
       t('stars','* A draw broke the tie.',951,726,35,C.ink,'left',600);
     }else if(n===25){
       const nr=cells.filter(e=>e.winner==='R').length;
       t('order',names(alternate?R.other:R.draw),905,309,32,C.muted,'left',400,595);
       buttons('order',['Original','Alternate'],s.order,902,419,570);
       t('totalReef','Reef wins '+nr+' of 9.',902,548,49,C.pink,'left',600);
       t('stars','* A draw broke the tie.',905,676,34,C.ink);
     }else{
       t('odds1','A chance of one in four?',921,373,39,C.pink,'left',600,590);
       vote(['Yes','Need a model'],900,557,586);
     }
     return a;
   }
   if(n>=27&&n<=32){
     const held=n===28, q=n===27||held?5:n===29?10:n===30?0:s.chips;
     const pr=R.probabilities(q);
     head(['Two separate fair coins.','Flip one fair coin once.','One fair coin gives both tickets the same name.','One fair coin gives the tickets opposite names.','Can Reef win 35% of the time?','Could two fair endings give Reef a 75% chance?'][n-27],50);
     sub(held?'Its outcome chooses the same ending on both tickets.':n===32?'Each ticket names Reef half the time. No assumption of independence.':'Each mark represents one twentieth of the chance, not a ballot.');
     center('xlabel','Ticket 15 adds',564,233,33,C.gold,600);
     center('ylabel','Ticket 14',132,291,30,C.ink,600);center('ylabel2','adds',132,328,30,C.ink,600);
     for(const [i,k] of [...'MR'].entries()){
       center('x'+k,F[k],407+i*313,299,34,C.ink,600);
       center('y'+k,F[k],154,429+i*175,34,C.ink,600);
     }
     for(const [i,k] of [...'MR'].entries())for(const [j,l] of [...'MR'].entries()){
       const id=k+l, x=407+j*313, y=429+i*175, c=(id==='RR')?C.pink:C.teal;
       rect('s'+id,x,y,298,158,held?'#191919':id==='RR'?'#392431':'#17302c',held?C.rule:id==='RR'?C.pink:C.rule,5,3);
       if(held)center('unknown'+id,'?',x,y,41,C.muted,600);
       else{
         const weight=pr.weights[id];
         center('weight'+id,weight,x,y+47,31,c,600);
         for(let b=0;b<weight;b++){
           const number=i===j?b:b+q;
           dot('chip'+i+'_'+number,x-94+(b%5)*47,y-44+42*Math.floor(b/5),29,c);
         }
       }
     }
     if(held){
       t('holdCoin','Chance of both Reef?',970,359,40,C.ink,'left',600);
       t('tossLabels','Tails: Moon. Heads: Reef.',971,440,33,C.muted);vote(['0%','25%','50%'],929,566,572);
     }else if(n===32){
       t('askBound','Both name Reef',964,334,45,C.pink,'left',600);
       t('bound','requires 14 to name Reef.',965,402,35,C.ink);
       eq('boundMath','0\\le P(\\text{Reef wins})\\le \\tfrac{1}{2}',1222,523,42,C.ink,615);
       center('notFreq','These are model bounds, not measured frequencies.',801,778,39,C.ink,600);
     }else{
       t('odds','Chance of both Reef',985,354,39,C.pink,'left',600);
       eq('joint','\\frac{'+pr.reef+'}{20}='+5*pr.reef+'\\%',1193,485,61);
       if(n===27)eq('separate','\\frac{1}{2}\\times\\frac{1}{2}=\\frac{1}{4}',1198,637,43,C.ink);
       if(n===29||n===30){
         t('marginal','Each row still has ten.',985,611,34);
         t('marginal2','So does each column.',985,666,34);
       }
       if(n===31){
         t('vary','Marks in the Reef–Reef square',104,734,32,C.muted);
         slider('chips',0,10,1005,734,754,'Marks in the joint Reef–Reef square');
       }
     }
     return a;
   }


   if(n===33||n===44){
     head(n===33?'Another screening. Which film leaves first?':'Can extra names ever change this result?');
     sub(n===33?'Eighteen new tickets. Original draw: Reef, Kites, Peaks, Moon.':'Members may append unused names without changing the order already written.');
     profile(n===33?[[6,'M'],[5,'RP'],[4,'PM'],[3,'K']]:[[6,'M'],[4,'R'],[3,'P'],[2,'KM']],267,117);
     if(n===33)vote(['Moon','Reef','Peaks','Kites'],111,768,1188);
     else vote(['Yes','No','It depends'],110,761,1190);
     return a;
   }

   if(n===41){
     head('Where did the twelve Peaks votes come from?',51);
     sub('Reef leaves. All five list Peaks next.');
     board(P.allP,3,{prefix:'d',gold:null,y:218,pitch:53,step:77,stubH:44,len:12,ring:[7,8,9,10,11],winner:'P',totalX:1433});
     eq('sum','4\\ \\text{original} + 3\\ \\text{from Kites} + 5\\ \\text{from Reef} = 12',800,493,42,C.ink);
     line('ledger-rule',91,556,1495,556,C.rule);
     const r1=P.second.rounds[0];
     const balance=r=>r.active+' active + '+r.tally.X+' exhausted = '+(r.active+r.tally.X);
     const tally=r=>[...r.live].map(k=>F[k]+' '+r.tally[k]).join(', ');
     t('same-first','Count 1: '+tally(r1),93,584,29,C.ink,'left',400,660);
     t('same-active',balance(r1),807,584,28,C.muted);
     t('same-out',F[r1.out]+' out',1494,584,29,C.ink,'right',600);
     line('branch-divider',788,625,788,800,C.rule);
     for(const [i,set]of [P.second,P.allP].entries()){
       const x=93+710*i, r2=set.rounds[1], end=set.final, runner=[...end.live].find(k=>k!==end.winner), col=i?C.gold:C.ink;
       t('branch-name'+i,i?'All three add Peaks':'As submitted',x,633,34,col,'left',600);
       t('branch-two'+i,'2: '+tally(r2),x,680,29,C.ink);
       t('branch-out'+i,F[r2.out]+' out',x+624,680,29,col,'right',600);
       t('branch-account2'+i,balance(r2),x+32,711,25,C.muted);
       t('branch-three'+i,'3: '+F[end.winner]+' wins '+end.tally[end.winner]+'–'+end.tally[runner],x,753,30,col,'left',600);
       t('branch-account3'+i,balance(end),x+32,785,25,C.muted);
     }
     return a;
   }
   if([34,35,37,40,45].includes(n)){

     const rr={34:2,35:3,37:2,40:2,45:2}[n];
     const set=({34:P.second,35:P.second,37:P.allR,40:P.allP,45:P.third})[n];
     const round=set.rounds[rr-1];
     head(({34:'Who leaves after Kites?',35:'Can three new choices erase a five-vote lead?',37:'All three add Reef. Who leaves next?',40:'After the Kites tickets move',45:'When would the count read an appended name?'})[n],51);
     sub(({34:'The three Kites tickets run out while three films are still in.',35:'Moon has ten of fifteen active votes. Three tickets ran out.',37:'Reef has eight. A majority now needs ten.',40:'Count 2: 18 active. Ten needed to win. The smallest pile leaves.',45:'Every ticket still counts as written. Moon has eight of fifteen.'})[n]);
     const ring=n===45?[14,15]:[16,17,18];
     board(set,rr,{prefix:n===45?'f':'d',gold:null,step:77,len:12,pitch:n===40?53:91,stubH:n===40?44:54,y:n===40?218:243,ring,winner:set.rounds[rr-1].winner,totalX:1433});
     if(n===34)vote(['Moon','Reef','Peaks'],93,760,1058);
     if(n===35)eq('gap','10-5=5',800,759,53);
     if(n===37)vote(['Moon','Reef','Peaks'],92,760,1018);
     if(n===40){
       line('next-rule',92,493,1492,493,C.rule);
       t('reef-prefix','All five Reef tickets list:',95,554,35,C.muted);
       icon('next-reef','R',603,554,52,C.teal);t('next-nameR','Reef',646,554,39,C.ink,'left',600);
       arr('next-arrow',777,554,888,554,C.muted);
       icon('next-peaks','P',955,554,52,C.teal);t('next-nameP','Peaks',1001,554,39,C.ink,'left',600);
       t('predict-next','Who wins after the next transfer?',92,642,43,C.ink,'left',600);
       vote(['Moon','Reef','Peaks'],92,742,1018);
     }
     if(n===45)t('stable','No ticket runs out. No extra choice gets read.',96,757,42,C.gold,'left',600);
     return a;
   }
   if(n===39){
     head('If all three add Peaks, who leaves after Kites?',51);
     sub('Recount from the first choices, not the original final totals.');
     const first=P.second.rounds[0], final=P.second.final;
     t('rewind-label','Count 1:',93,222,33,C.ink,'left',600);
     t('rewind-active',first.active+' active',244,222,33,C.muted);
     for(const [i,k] of [...first.live].entries()){
       const x=558+234*i;
       icon('rewind-icon'+k,k,x,222,39,C.teal);
       t('rewind-name'+k,F[k]+' '+first.tally[k],x+34,222,34,C.ink,'left',600);
     }
     line('rewind-line',93,271,1491,271,C.rule);
     const v=s.votes[n]??3;
     for(const [i,idy] of [16,17,18].entries()){
       const y=336+i*114;
       tag('d'+idy,idy,'K',243,y,253,{gold:false,color:C.teal});
       t('draftK'+i,'Kites',429,y,38,C.ink,'left',600);
       arr('fromKites'+i,550,y,679,y,C.muted);
       t('draftAppend'+i,F['-MRP'[v]],723,y,45,C.gold,'left',600);
       if(v>0)icon('proposed'+i,'-MRP'[v],916,y,54,C.gold);
     }
     line('editLine',1032,291,1032,623);
     t('fixed','Original final result',1094,333,37,C.muted,'left',600);
     for(const [i,k] of [...final.live].entries()){
       const y=424+86*i,x=1109;
       icon('prior-icon'+k,k,x,y,44,C.muted);
       t('prior-name'+k,F[k],x+40,y,41,C.muted,'left',600);
       t('prior-count'+k,final.tally[k],1430,y,41,C.muted,'right',600);
     }
     buttons('vote'+n,['Stop','Moon','Reef','Peaks'],v,100,749,1262);
     return a;
   }
   if(n===36){
     head('Can a fallback to either finalist change the winner?',49);
     sub('Only tickets 16, 17 and 18 can add a name.');
     for(const [i,idy]of [16,17,18].entries()){
       const yy=280+139*i;
       tag('d'+idy,idy,'K',258,yy,281,{gold:false,color:C.teal});
       t('draftK'+i,'Kites',448,yy,39,C.ink,'left',600);
       arr('fromKites'+i,585,yy,715,yy,C.muted);
       const v=s.votes[n], c=v===undefined?'?':F['-MRP'[v]];
       t('draftAppend'+i,c,756,yy,44,C.gold,'left',600);
       if(v>0)icon('proposed'+i,'-MRP'[v],963,yy,57,C.gold);
     }
     line('editLine',1056,225,1056,644);
     t('fixed','As submitted',1120,292,35,C.muted);
     icon('lane-iM','M',1096,400,40,C.teal);t('fixM','Moon',1132,400,43,C.teal,'left',600);t('fixNv','10',1380,400,43,C.teal,'right',600);
     icon('lane-iR','R',1096,491,40,C.pink);t('fixR','Reef',1132,491,43,C.pink,'left',600);t('fixRv','5',1380,491,43,C.pink,'right',600);
     vote(['Stop','Moon','Reef'],100,750,1262);
     return a;
   }
   if(n===38){
      head('Why can none of these 27 edits beat Moon?');
      sub('Only Stop, Moon or Reef can follow Kites. Peaks stays at four.');
      const xs=290,ys=333,dx=111,dy=96;
      ['Stop','Moon','Reef'].forEach((label,i)=>{
        t('row'+i,label,99,ys+dy*i,34,C.muted,'left',600);
        center('above'+i,'17: '+label,xs+dx*(i*3+1),245,32,C.muted,600);
      });
      t('16','16 adds',94,244,32,C.muted,'left',600);
      for(const [j,d] of cube.entries()){
        const x=xs+dx*(j%9), y=ys+dy*Math.trunc(j/9);
        rect('safe'+d.key,x,y,92,79,C.deep,C.teal,5,2);icon('safeIcon'+d.key,d.winner,x,y,56,C.teal);
        if(j>17)center('case18'+j,F[d.key[2]],x,y+77,26,C.muted);
      }
      t('18','18 adds',94,ys+2*dy+77,29,C.muted,'left',600);
      icon('lane-iM','M',1368,279,68,C.teal);t('winB','27',1368,377,89,C.teal,'center',600);
      center('winA','Moon wins',1368,459,34,C.ink,600);
      line('safeLine',92,660,1506,660,C.rule);
      eq('safeBound','\\text{Moon} \\ge 6+4 = 10 \\qquad \\text{Reef} \\le 5+3 = 8',800,751,46);
      return a;
   }
   if(n===42){
      head('What’s the fewest new names that can make Peaks win?',51);
      sub('Choose a fallback for each ticket. The draw removes Reef before Peaks if tied for last.',157,C.muted,32);
      for(let i=0;i<3;i++){
        const y=311+i*142,k=s.triplet[i];
        tag('d'+(16+i),16+i,'K',153,y,83,{h:66,gold:false,focus:s.activeRow===i});
        buttons('slot'+i,['Stop','Moon','Reef','Peaks'],'-MRP'.indexOf(k),235,y,658,32,false);
      }
      const run=R.count(R.lab2(s.triplet)),rr=run.rounds[1],end=run.final;
      line('labsplit',952,243,952,744);
      t('labhdr','After Kites leaves',1020,248,38,C.ink,'left',600);t('labact',rr.active+' active; '+rr.target+' needed to win.',1022,290,30,C.muted);
      ['M','R','P','X'].forEach((k,i)=>{
        const y=336+i*67;
        t('lab'+k,F[k],1023,y,33,k==='X'?C.red:C.muted);
        for(let j=0;j<rr.tally[k];j++)dot('labdot'+k+j,1221+j*26,y,19,k==='X'?C.red:matrixTone(k));
        t('labv'+k,String(rr.tally[k]),1497,y,36,C.ink,'right',600);
      });
      line('labsep',1018,601,1494,601);
      t('labout',F[rr.out]+(rr.tie?' leaves by draw.':' leaves.'),1021,649,34,rr.tie?C.pink:C.ink);
      t('labwin',F[end.winner]+' wins: '+end.tally[end.winner]+' of '+end.active,1021,725,38,C.gold,'left',600,500);
      t('labKey','1–3 select a ticket.   [  ] change the ending.',104,740,31,C.muted);
      return a;
   }
   if(n===43){
      head('How many edits change the winner?');
      sub('Ticket 16 is fixed in each block. Read ticket 17 down and ticket 18 across.');
      const keys='-MRP';
      for(const [i,x1]of [...keys].entries()){
        const cx=259+352*i;
        center('colhdr'+i,'16: '+F[x1],cx,253,34,C.ink,600);
        for(const [j,x2]of [...keys].entries()){
           const x=cx-75+j*58, y=361+j*59;
           center('col'+i+j,x2==='-'?'–':x2,x,307,27,C.muted,600);
           center('row'+i+j,x2==='-'?'–':x2,cx-134,y,27,C.muted,600);
           for(const [m,x3]of [...keys].entries()){
             const run=keySecond[i*16+j*4+m],xx=cx-75+m*58;
             rect('sq'+run.key,xx,y,51,51,run.winner==='M'?C.deep:'#413719',null,3);
             center('out'+run.key,run.winner,xx,y,32,matrixTone(run.winner),600);
           }
        }
      }
      const peaks=keySecond.filter(r=>r.winner==='P'), p=peaks.length;
      const tieFree=peaks.filter(r=>!r.rounds.some(x=>x.tie)).length;
      center('legend','– means Stop.   M is Moon, R is Reef, P is Peaks.',795,593,29,C.muted);
      center('minimum','One new name can win by draw. Two can win without a draw.',796,644,36,C.ink,600);
      center('countP',p+' Peaks wins',446,708,44,C.gold,600);
      center('countM',(keySecond.length-p)+' Moon wins',1151,708,44,C.teal,600);
      center('countSub',tieFree+' without a draw, '+(p-tieFree)+' with the fixed draw',446,751,28,C.muted,400);
      center('noprobs','64 plans, not 64 equally likely outcomes.',1141,751,28,C.muted,400);
      return a;
   }
   if(n===47){
     head('References and credits');
     line('sourceRule',93,662,1502,662);
     t('credit','The film club and its tickets are fictional. All artwork is drawn in code.',94,714,31,C.muted);return a;
   }
   throw Error('No scene '+n);
 }
 return {init,clone,modify,stateKey,scene};
});

