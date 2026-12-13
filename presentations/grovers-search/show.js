const stage=document.querySelector('main'),Y='#ffd54a',T='#86d8ca',P='#f4a8ce',R='#ff806e',W='#f2f0e9',M='#bdbbb5',L='#494946'
const $=s=>document.querySelector(s),seq=n=>Array.from({length:n},(_,i)=>i),bit=(i,n)=>i.toString(2).padStart(Math.log2(n),'0'),pct=x=>+(100*x).toFixed(2)+'%',num=x=>String(+x.toFixed(3)).replace('-','−')
const txt=(x,y,t,c=W,z=28,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" style="fill:${c};font-size:${z}px">${t}</text>`
const line=(a,b,c,d,col=L,width=2,dash='')=>`<path d="M${a} ${b} L${c} ${d}" stroke="${col}" stroke-width="${width}" stroke-dasharray="${dash}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const box=(x,y,w,h,c,s='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${s}" stroke-width="2" rx="4"/>`
const svg=(inner,h=380)=>`<svg class="plot" viewBox="0 0 1200 ${h}">${inner}</svg>`
const tools=(...s)=>'<div class="tools">'+s.join('')+'</div>',btn=(name,act)=>`<button onclick="${act}">${name}</button>`
const range=(min,max,val,name)=>`<input step="${v==='shots'?'any':'1'}" aria-label="${name}" type="range" min="${min}" max="${max}" value="${val}" onpointerdown="halt()" oninput="halt();valueSet(Math.round(+this.value))">`
const eq=t=>t?`<div class="eq" data-tex="${t}">${katex.renderToString(t,{displayMode:true})}</div>`:''
const xs=(a,f)=>a.map(f).join(''),avg=a=>a.reduce((s,x)=>s+x,0)/a.length,flat=n=>seq(n).map(()=>1/Math.sqrt(n)),mark=(a,j)=>a.map((x,i)=>i===j?-x:x),diff=a=>a.map(x=>2*avg(a)-x)
function H(a,mask){return a.map((x,i)=>(a[i&~mask]+(i&mask?-1:1)*a[i|mask])/Math.SQRT2)}
const all=a=>seq(Math.log2(a.length)).reduce((v,i)=>H(v,1<<i),a)
function state(n,k,j=5){let a=flat(n);while(k-->0)a=diff(mark(a,j));return a}
const four=mark(flat(4),3),A=all(four),B=A.map((x,i)=>i?-x:x)
const gates=['Oracle','H × 3','X × 3','H on top','CCX','H on top','X × 3','H × 3','Phase π']
const trace=[flat(8)]
for(let op of [a=>mark(a,5),all,a=>a.slice().reverse(),a=>H(a,4),a=>a.map((x,i)=>i%4===3?a[i^4]:x),a=>H(a,4),a=>a.slice().reverse(),all,a=>a.map(x=>-x)])trace.push(op(trace.at(-1)))
let lastAngle=0
let at=0,v,frame,transition,setting=50,mode=0,count=0,picks=[],word=0,seed=101,shown=null,prior='',moves=0
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function halt(){cancelAnimationFrame(frame)}
function tween(ms,draw,done=()=>{}){
 halt();let t=performance.now()
 function tick(now){let u=reduced()?1:Math.min(1,Math.max(0,(now-t)/ms));draw((1-Math.cos(Math.PI*u))/2);if(u<1)frame=requestAnimationFrame(tick);else done()}
 tick(t)
}
function sample(p,k){let s=seed,h=0;while(k-->0){s=(Math.imul(1664525,s)+1013904223)>>>0;if(s/4294967296<p)h++}return h}
function trial(k){let n=count
 if(k<=1){halt();count+=k;refresh();return}
 let dest=count+k
 tween(950,p=>{count=n+Math.round(p*k);refresh()})
}
function valueSet(x){setting=x;count=0;refresh()}
function refresh(){let a=$('#live');if(a){a.innerHTML=live();}if($("#setting"))$("#setting").textContent=unit()}
function switchTo(x){
 halt()
 if(v==='trace'){
 const a=$('#live'),old=mode
 a.querySelectorAll('button').forEach(b=>b.disabled=true)
 tween(1100,p=>{
  if(p>=.5&&mode!==x){mode=x;refresh();a.querySelectorAll('button').forEach(b=>b.disabled=true)}
  a.querySelector('svg').style.opacity=Math.abs(1-2*p)
  a.querySelector('svg text').textContent=p<1?'Gate '+old+' / 9':'Gate '+mode+' / 9'
 },()=>{a.querySelectorAll('button').forEach(b=>b.disabled=false)})
 return
 }
 mode=x;count=0;refresh();if(!reduced())$('#live').animate([{opacity:.5},{opacity:1}],{duration:390})}
const shots=()=>tools(btn('⅓ pulse','halt();valueSet(100/3);$(\'main input\').value=setting'),btn('1 shot','trial(1)'),btn('100 shots','trial(100)'),btn('Reset','trial(-count)'),'<small>Simulation · seed 101</small>')
const light=(x,y,on)=>dot(x,y,58,on?'#153e3e':'#242424')+dot(x,y,37,on?'#297b79':'#333')+dot(x,y,20,on?T:L)
function words(){
 if(v==='game')return '<div class="chips">'+xs(seq(8),i=>`<button ${picks.includes(i)||picks.includes(5)?'disabled':''} class="${picks.includes(i)&&i===5?'win':''}" onclick="picks.push(${i});refresh()">${bit(i,8)} ${picks.includes(i)?i===5?'★':'×':''}</button>`)+'</div>'+tools('Checks taken',String(picks.length),btn('Reset','picks=[];refresh()'))
 if(v==='odds')return svg(xs(seq(8),i=>box(52+i*139,100,118,106,i===0?'#234b47':i===1?'#603c54':'#222')+txt(111+i*139,167,bit(i,8),W,36))+txt(111,250,'Check',T)+txt(250,250,'Guess',P),300)
 let d=bit(word,8)
 return svg(xs([0,1,2],i=>light(330+270*i,118,+d[i])+txt(330+270*i,285,d[i],+d[i]?T:M,80)),320)
}
function dial(){
 let t=setting*Math.PI/200,a=Math.cos(t),b=Math.sin(t),x=145+a*293,y=326-b*293
 return svg(line(145,20,145,326)+line(145,326,477,326)+'<path d="M145 33 A293 293 0 0 1 438 326" fill="none" stroke="'+L+'" stroke-width="3"/>'+line(145,326,x,326,T,8)+line(x,326,x,y,Y,8)+line(145,326,x,y,W,4)+dot(x,y,8,W)+txt(111,44,'1',Y)+txt(470,363,'0',T)+txt(655,55,'Amplitude',M)+txt(993,55,'Chance',M)+xs([a,b],(q,i)=>txt(536,136+86*i,i,i?Y:T,38)+txt(655,136+86*i,num(q),W,38)+box(838,105+86*i,300,34,'#262626')+box(838,105+86*i,q*q*300,34,i?Y:T)+txt(988,179+86*i,pct(q*q),W,25))+txt(855,333,v==='pulse'?'Ideal pulse from 0':count?sample(b*b,count)+' ones in '+count+' trials':'Fresh preparation each shot',M,26),370)
}
function split(){
 if(v==='mix'){let a=[1,0,Math.SQRT1_2][mode],b=[0,1,Math.SQRT1_2][mode];return svg(txt(298,65,'Input',M)+txt(902,65,'Output',M)+line(396,191,803,191,T,3)+box(548,139,104,104,'#183937',T)+txt(600,209,'H',T,54)+xs([a,b],(x,i)=>txt(155,147+i*126,i,M)+txt(295,147+i*126,num(x),W,45)+txt(905,147+i*126,num((a+(i?-b:b))/Math.SQRT2),i&&a<b?R:W,45)+txt(1043,147+i*126,i,M)),335)}
 if(['paths','cancel'].includes(v))return svg(xs([0,1],i=>line(144,192,430,78+230*i,T,4)+txt(461,90+230*i,i,T,36)+xs([0,1],j=>line(490,78+i*230,878,78+j*230,i*j?R:T,4)+txt(788,(i===j?(i?346:58):(i?177:222)),i*j?'−½':'+½',i*j?R:T,30))+txt(911,90+230*i,i,W,36)+(v==='cancel'?txt(1068,90+230*i,i?'0%':'100%',Y,46):''))+txt(112,205,0,W,36)+txt(282,101,'H',M)+txt(600,45,'H',M)+txt(299,373,'Add signed amplitudes, then square.',M,24),390)
 let phase=v==='phase'
 return svg(xs([0,1],i=>{let y=110+170*i,p=phase?i*mode:i*.5;return txt(90,y+10,'0',W,33)+line(115,y,733,y,M,3)+xs(['H',i?(phase?(mode?'Z':'—'):'Read'):'—',v==='same'?'—':'H'],(s,j)=>box(183+187*j,y-38,121,76,'#171717',j===1&&i?P:T)+txt(243+187*j,y+11,s,j===1&&i?P:T,32))+box(757,y-22,321,44,'#292929')+box(757,y-22,321*(v==='same'?.5:count?sample(p,count)/count:0),44,i?P:T)+txt(917,y+67,v==='same'?'50% ones':count?sample(p,count)+' / '+count+' ones':'?',W,26)}),359)
}
function pair(){
 let a=v==='four'?flat(4):v==='bell'?(mode?[1,0,0,0]:[Math.SQRT1_2,0,0,Math.SQRT1_2]):[Math.SQRT1_2,0,Math.SQRT1_2,0]
 return svg(xs([0,1],i=>txt(97,134+i*130,'0')+line(124,123+i*130,523,123+i*130,M,3)+(i===0||v==='four'?box(195,88+i*130,70,70,'#143332',T)+txt(230,135+i*130,'H',T,35):''))+(v==='bell'?line(384,123,384,253,Y,4)+dot(384,123,10,Y)+dot(384,253,28,Y)+txt(384,264,'+', '#111',33)+(mode?txt(316,328,'Gates reversed',M):''):'')+xs(a,(x,i)=>txt(684,68+i*83,bit(i,4),x?T:M,33)+box(740,42+i*83,x*x*297,28,T)+txt(1126,67+i*83,pct(x*x),W,27)),370)
}
const fares=[62,34,85,51,28,72,43,97]
function market(){
 let cost=v==='minimum'?fares[mode]:setting,wins=fares.filter(x=>x<cost).length,p=wins/8
 return svg(xs(fares,(x,i)=>box(67+i*137,295-2.5*x,98,2.5*x,x<cost?Y:'#476260')+txt(116+i*137,282-2.5*x,'$'+x,x<cost?Y:W)+txt(116+i*137,331,bit(i,8),M,22))+xs(seq(8),i=>line(49+i*137,295-cost*2.5,72+i*137,295-cost*2.5,P,4))+txt(600,392,wins+' below $'+cost+(v==='many'?'         ·         after one round   '+pct(p*(3-4*p)**2):''),Y,32),410)
}
function live(){
 if(['game','bits','odds','return'].includes(v))return words()
 if(['pulse','shots'].includes(v))return dial()
 if(['same','mix','paths','cancel','between','phase'].includes(v))return split()
 if(['bell','four','pair'].includes(v))return pair()
 if(v==='check')return svg(line(260,165,934,165,M,4)+xs([0,1],i=>line(348+280*i,165,469+280*i,165-(mode&(2>>i)?0:95),T,10)+dot(348+280*i,165,11,W)+dot(469+280*i,165,11,W)+txt(409+280*i,253,(mode>>(1-i))&1,T,49))+light(934,165,mode===3),320)
 if(['minimum','many'].includes(v))return market()
 if(v==='law'){let n=2**setting,k=Math.floor(Math.PI/(4*Math.asin(1/Math.sqrt(n))))
 return svg(txt(600,62,setting+' qubits     ·     '+n.toLocaleString('en-US')+' addresses',W,38)+xs([(n+1)/2,k],(x,i)=>txt(98,150+i*124,i?'Grover rounds':'Mean checks to a hit',i?Y:P,28,'start')+txt(1101,150+i*124,x.toLocaleString('en-US'),W,33,'end')+box(98,170+i*124,1000*Math.log2(x)/20,19,i?Y:P))+txt(600,363,'Log scale · equal steps double the count',M,23),382)}
 if(v==='trace')return tools(btn('←','switchTo(Math.max(0,mode-1))'),mode?gates[mode-1]:'Prepared',btn('Next gate →','switchTo((mode+1)%10)'))+bars(trace[mode],5,null,'Gate '+mode+' / 9',false)+'<small>Qiskit · grover_operator　　CCX flips the top bit when both lower bits are 1</small>'
 if(v==='estimate')return svg(xs([1,2],(n,j)=>{let f=k=>Math.sin((2*k+1)*Math.asin(Math.sqrt(n/8)))**2;return txt(361+480*j,42,n+' of 8 marked',j?P:T)+xs(seq(11),k=>dot(121+k*97,308-225*f(k),9,j?P:T))})+xs([0,.5,1],s=>line(110,308-225*s,1111,308-225*s,L,1)+txt(65,317-225*s,pct(s),M,23))+xs(seq(11),i=>txt(121+i*97,347,i,M,24))+txt(600,404,'Grover rounds',M),424)
 if(v==='period')return svg(xs(seq(9),i=>txt(117+121*i,160,2**i,W,32)+txt(117+121*i,267,2**i%15,i%4===0?Y:T,46))+txt(600,74,'Powers of two',M)+line(61,195,1133,195)+txt(600,335,'Remainder after division by 15',M),375)
 return ''
}
function bars(a,j,mean=null,label='',show=true){
 let n=a.length,d=1010/n
 return svg(txt(75,36,['g4d','g4e'].includes(v)?'Pink dots after reflection':label||'Amplitude',M,25,'start')+(show?txt(918,32,(['g4d','g4e'].includes(v)?'Before　':'')+'P('+bit(j,n)+')　'+pct(a[j]**2),Y,29,'end'):'')+line(84,195,1116,195,M)+xs([-1,0,1],i=>txt(50,203-133*i,i,M,23))+xs(a,(q,i)=>{
 let x=95+(i+.5)*d,w=Math.min(107,d*.62),c=i===j?Y:T
 return box(x-w/2,195-Math.max(0,q)*133,w,Math.abs(q)*133,c)+txt(x,375,bit(i,n),i===j?Y:M,n===16?21:27)+(n<=8?txt(x,195-q*133+(q<=0?30:-12),num(q),c,23):'')+
 ((v==='g4d'&&i!==j)||(v==='g4e')?line(x,195-q*133,x,195-133*(.5-q),P,4,'7 4')+dot(x,195-133*(.5-q),8,P)+(i===3?xs([-.125,.625],h=>line(x-12,195-h*133,x+12,195-h*133,W,3)):''):'')
 })+(mean==null?'':line(83,195-mean*133,1120,195-mean*133,P,3,'10 6')+txt(1143,202-mean*133,'m',P)),390)
}
const spec={g4a:[flat(4),3],g4b:[four,3],g4c:[four,3,.25],g4d:[four,3,.25],g4e:[four,3,.25],g4f:[diff(four),3,.25],implement:[A,3,null,'H on both wires',false],keep:[B,3,null,'Keep 00',false],undo:[all(B),3],g8a:[flat(8),5],g8b:[mark(flat(8),5),5,avg(mark(flat(8),5))],g8c:[state(8,1),5],g16a:[flat(16),5]}
for(let i=1;i<=4;i++)spec['r'+i]=[state(16,i),5,null,'Round '+i]
function uEnd(v,th){return v==='geometry'?th:v==='mirror'?3*th:9*th}
function circle(t,start){
 let th=Math.asin(.25),x=u=>541+251*Math.cos(u),y=u=>304-251*Math.sin(u)
 // Equal scales on both axes.
 let u=v==='geometry'?th:v==='mirror'?(t<.45?1-2*t/.45:-1+4*(t-.45)/.55)*th:(3+6*t)*th
 if(start!=null)u=v==='mirror'?(t<.45?start+(-th-start)*t/.45:-th+4*th*(t-.45)/.55):start+(uEnd(v,th)-start)*t
 lastAngle=u
 return svg(line(238,304,870,304,M,2)+line(541,26,541,358,M,2)+'<path d="M290 304 A251 251 0 0 1 792 304" stroke="'+L+'" stroke-width="3" fill="none"/>'+txt(357,48,'Target',Y,23,'end')+txt(541,372,'Other 15 combined',T,24)+
 (v!=='geometry'?line(292,368,908,209,P,3,'9 6')+txt(948,215,'Start',P,23):'')+
 (v==='turn'?xs(seq(5),k=>{let a=(2*k+1)*th;return a<=u+.001?dot(x(a),y(a),7,T)+txt(541+287*Math.cos(a),309-287*Math.sin(a),k,T,23):''}):'')+
 line(541,304,x(u),304,T,6)+line(x(u),304,x(u),y(u),Y,5)+line(541,304,x(u),y(u),W,4)+dot(x(u),y(u),9,Y)+txt(1019,90,num(u*180/Math.PI)+'°',W,30)+txt(1019,138,pct(Math.sin(u)**2),Y,34)+(v==='geometry'?txt(1019,253,'Before round 1',M,23):''),401)
}
function hardware(){
 let labels=['H','X','CCZ','X','H','X','CCZ','X','H']
 return svg(xs([0,1,2],i=>txt(66,136+i*85,'0')+line(100,125+i*85,1113,125+i*85,M,2))+xs(labels,(s,k)=>{
 let x=164+k*111,c=k>0&&k<4?Y:T
 if(s==='CCZ')return line(x,125,x,295,c,4)+xs(seq(3),i=>dot(x,125+85*i,11,c))+txt(x,359,'CCZ',c,24)
 return xs(seq(3),i=>(k===1||k===3)&&i!==1?'':box(x-26,99+85*i,52,52,'#171717',c)+txt(x,135+85*i,s,c,29))
 })+txt(164,53,'Prepare',T)+txt(386,53,'Mark 101',Y)+txt(839,53,'Reflect',T)+line(107,70,219,70,T)+line(230,70,541,70,Y)+line(554,70,1122,70,T),395)
}
const sourceSets=[
[['3Blue1Brown','Grover’s algorithm','https://www.youtube.com/watch?v=RQWpF2Gb-gU'],['3Blue1Brown','Follow-up on the oracle','https://www.youtube.com/watch?v=Dlsa9EBKDGI'],['John Watrous · IBM','Single systems, amplitudes and H','https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information'],['John Watrous · IBM','Multiple systems and entanglement','https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/multiple-systems/introduction'],['IBM Quantum Learning','Geometry of the two reflections','https://quantum.cloud.ibm.com/learning/en/modules/computer-science/grovers'],['Grover · 1996','Original search algorithm','https://arxiv.org/abs/quant-ph/9605043'],['Boyer et al. · 1998','Search with several solutions','https://arxiv.org/abs/quant-ph/9605034'],['Qiskit · 2.1.0','grover_operator lines 212–282 · gate order reproduced in JavaScript','https://github.com/Qiskit/qiskit/blob/2.1.0/qiskit/circuit/library/grover_operator.py#L212-L282']],
[['Dürr & Høyer','Finding a minimum · fares are invented','https://arxiv.org/abs/quant-ph/9607014'],['Brassard et al.','Amplitude amplification and estimation','https://arxiv.org/abs/quant-ph/0005055'],['Shor','Factoring and discrete logarithms','https://arxiv.org/abs/quant-ph/9508027'],['NIST · 2024','Post-quantum cryptography standards','https://www.nist.gov/news-events/news/2024/08/announcing-approval-three-federal-information-processing-standards-fips'],['Brown, Kim & Monroe · 2016','Fig. 1 · Yb⁺ trap schematic, seven-ion inset and energy levels · panels separated · CC BY 4.0','https://www.nature.com/articles/npjqi201634'],['Figgatt et al. · 2017','Fig. 3 · trapped-ion search · full panel, ASP outlined, authors’ 1% SPAM correction · CC BY 4.0','https://www.nature.com/articles/s41467-017-01904-7'],['Google Quantum AI and Collaborators · 2025','Fig. 1 · Willow memory · original figure with optional zoom · CC BY-NC-ND 4.0','https://www.nature.com/articles/s41586-024-08449-y'],['DeBry et al. · 2026','Protecting quantum information in a single ion','https://www.nature.com/articles/s41567-026-03315-2']]]
function zoomMemory(){
 const img=$('#willow'),btn=$('#magnify')
 mode=1-mode
 img.style.transform=mode?'scale(1.55)':'scale(1)'
 btn.textContent=mode?'Full figure':'Enlarge panel d'
}
function content(){
 if(v==='title')return '<div style="font-size:6.1cqw;letter-spacing:-.035em">Finding <b>101</b> with Grover’s algorithm</div>'
 if(v.startsWith('refs'))return '<div class="refs">'+xs(sourceSets[v==='refs1'?0:1],([a,b,c])=>`<div><a target="_blank" rel="noopener" href="${c}">${a}</a>　${b}</div>`)+(v==='refs2'?'<small><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a>　 <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank">CC BY-NC-ND 4.0</a>　 Classroom simulations use seed 101.</small>':'')+'</div>'
 if(v==='ion'||v==='lab')return '<div class="crop" style="width:76cqw;height:41cqw"><img src="media/brown.jpg" alt="Chip trap schematic with an image of seven ytterbium ions"></div><small>Brown et al. · Fig. 1a</small>'+(v==='lab'?'<div>Prepare　→　Laser pulses　→　Count photons</div>':'')
 if(v==='read')return '<div class="crop" style="width:68cqw;height:38cqw"><img style="margin-top:-56%" src="media/brown.jpg" alt="Optical pumping and fluorescence detection"></div><div>↓　0　dark　　　↑　1　bright</div><small>Brown et al. · Fig. 1b–c</small>'
 if(v==='data'||v==='compare')return '<div style="position:relative"><img style="width:97cqw" src="media/figgatt-fig3.jpg" alt="Detection probability by marked word. Phase oracle on the right.">'+(v==='compare'?'<div class="rise" style="position:absolute;left:74.6%;width:8.2%;height:8%;top:54%;border:3px solid #be4e24"></div>':'')+'</div><small>Figgatt et al. · Fig. 3　　　 Phase oracle　·　row 101　·　one round</small>'
 if(v==='memory')return '<div class="crop" style="width:96cqw;height:38.08cqw"><img id="willow" src="media/willow-fig1.png" style="width:96cqw;aspect-ratio:2168/860;transform-origin:100% 100%;transition:transform '+(reduced()?0:1.25)+'s ease-in-out" alt="Willow logical error per cycle decreases as code distance increases"></div>'+tools('<small>Google Quantum AI · Fig. 1　　 d　Memory error per cycle</small>','<button id="magnify" onclick="zoomMemory()">Enlarge panel d</button>')
 if(v==='hardware')return hardware()+tools('<small>X flips a bit　　 H mixes amplitudes　　 CCZ marks 111</small>')
 if(['mirror','turn','geometry'].includes(v))return '<div id="motion" style="width:100%">'+circle(1)+'</div>'
 if(spec[v])return '<div id="motion" style="width:100%">'+bars(...spec[v])+'</div>'+(['g4f','g8c','r1','r2','r3','r4'].includes(v)?tools(btn('Run 100','batch()'),'<output id="score">Ideal simulation · seed 101</output>'):'')
 let ui=''
 if(v==='bits')ui=tools(...seq(3).map(i=>btn('Detector '+(i+1),'word^='+(4>>i)+';refresh()')),'<small>Model</small>')
 if(v==='return')ui='<div>Phase oracle　·　corrected success rate <b>55.1 ± 0.7%</b></div><small>Model readout · Figgatt et al., Fig. 3</small>'
 if(['pulse','shots','law','many'].includes(v)){
 let [a,b,s]=v==='law'?[2,20,'Qubits']:v==='many'?[20,100,'Fare limit']:[0,100,'Pulse duration']
 ui=tools(s,range(a,b,setting,s),'<output id="setting">'+unit()+'</output>')+(v==='shots'?shots():'')
 }
 if(v==='same')ui='<small>H　Hadamard gate　　　 Read　intermediate measurement</small>'
 if(v==='mix')ui=tools(btn('Start at 0','switchTo(0)'),btn('Start at 1','switchTo(1)'),btn('Equal split','switchTo(2)'))
 if(v==='between'||v==='phase')ui=tools(v==='phase'?btn('Toggle Z','switchTo(1-mode)'):'',btn('Run 100','trial(100)'),'<small>Simulation · seed 101</small>')
 if(v==='bell')ui=tools(btn('Reverse / restore','switchTo(1-mode)'))
 if(v==='check')ui=tools(btn('Left switch','switchTo(mode^2)'),btn('Right switch','switchTo(mode^1)'))
 if(v==='minimum')ui=tools('<small>Model fares</small>',...fares.map((x,i)=>btn('$'+x,'switchTo('+i+')')))
 return '<div id="live" style="width:100%">'+live()+'</div>'+ui
}
function unit(){return v==='law'?setting:v==='many'?'$'+setting:(setting===100/3?'⅓ of a π pulse':setting+'% of a π pulse')}
function batch(){
 let [a,j]=spec[v],n=count
 tween(1050,p=>{count=n+Math.round(100*p);$('#score').textContent=bit(j,a.length)+' hits　'+sample(a[j]**2,count)+' / '+count+'　·　seed 101'})
}

const nav=ProjectionControls.mount({count:slides.length,goTo:i=>go(i,document.activeElement?.type==='range'),replayAtEnd:true})
function go(i,seek=false){
 if(!slides[i])return
 halt()
 const oldMode=mode,angle=lastAngle,old=v,oldPlot=shown,prev=at
 at=i;v=slides[i].view;nav.update(i)
 stage.setAttribute('aria-label',slides[i].title)
 const moving=!seek&&!reduced()&&i!==prev
 if(!(['pulse','shots'].includes(v)&&['pulse','shots'].includes(old)))setting=v==='law'?20:v==='many'?40:50
 mode=0;count=0;picks=[];word=v==='return'?5:0
 shown=spec[v]?.[0]||null
 const linked=shown&&oldPlot?.length===shown.length
 const linkedScene=linked||[['data','compare'],['pulse','shots'],['paths','cancel'],['mirror','turn','geometry'],['between','same','phase']].some(a=>a.includes(old)&&a.includes(v))
 stage.innerHTML='<article class="'+(moving&&!linkedScene?'enter':'')+'">'+content()+eq(slides[i].tex)+'</article>'
 const article=$('article')
 if(spec[v]||['geometry','mirror','turn','paths','cancel','pulse','shots','same','between','phase','four','pair','bell'].includes(v))article.classList.add('register')
 if(['data','compare'].includes(v))article.classList.add('published')
 if(moving){
 if(v==='between'||v==='phase'){
 const bars=$('#live')
 bars.animate([{opacity:0},{opacity:1}],{duration:690})
 }
 const result=$('.eq')
 if(result)result.classList.add('rise')
 if(linkedScene&&!linked&&!['mirror','turn','between','phase'].includes(v)){
 let target=$('#live')||$('.eq')||$('#motion')
 target?.animate([{opacity:.38},{opacity:1}],{duration:690})
 }
 if(linked&&(['implement','keep','undo'].includes(v)||['implement','keep','undo'].includes(old))){
 let chart=$('#motion')
 chart.innerHTML=bars(...spec[old])
 tween(1050,p=>{
  chart.style.opacity=Math.abs(1-2*p)
  if(p>=.5)chart.innerHTML=bars(...spec[v])
 })
 }else if(linked){
 let target=shown,from=oldPlot,j=spec[v][1],round=/^r/.test(v)&&i===prev+1
 let mid=round?mark(from,j):null
 if(result)result.style.visibility='hidden'
 const run=$('article .tools button')
 if(run)run.disabled=true
 tween(round?2350:1100,p=>{
 let first=round&&p<.5,a=round&&!first?mid:from,b=first?mid:target,f=round?(first?Math.min(1,p/.4):Math.max(0,(p-.55)/.45)):p
 shown=a.map((q,k)=>q+(b[k]-q)*f)
 let changing=from.some((x,k)=>Math.abs(x-target[k])>1e-9)
 let graph=bars(shown,j,round&&p>.39?avg(mid):spec[v][2],p<1&&changing?'Moving bar tips':spec[v][3],spec[v][4])
 $('#motion').innerHTML=graph
 let labels=$('#motion').querySelectorAll('text')
 labels.forEach(l=>{if(changing&&p<1&&(l.textContent.includes('%')||l.style.fontSize==='23px'&&+l.getAttribute('x')>60&&l.textContent!=='m'))l.style.opacity=0})
 if(['g4c','g4d','g4e'].includes(v))$('#motion').querySelectorAll('[stroke="#f4a8ce"],[fill="#f4a8ce"]').forEach(x=>x.style.opacity=Math.min(1,p*2))
 },()=>{if(run)run.disabled=false;if(result){result.style.visibility='';result.animate([{opacity:0},{opacity:1}],{duration:450})}})
 }else if(['geometry','turn','mirror'].includes(v)&&linkedScene){
 const destination=uEnd(v,Math.asin(.25))
 tween(2600,p=>$('#motion').innerHTML=circle(p,angle))
 }
 else if(['law','pulse','many'].includes(v)){
 let r=$('#live + .tools input'),a=+r.min,b=+r.max,hold=v==='law'?4:v==='many'?40:50
 let start=old==='shots'?setting:old==='minimum'?fares[oldMode]:a
 tween(6100,p=>{setting=Math.round(p<.12?start+(a-start)*p/.12:p<.36?a+(hold-a)*(p-.12)/.24:p<.52?hold:p<.86?hold+(b-hold)*(p-.52)/.34:p<.93||v==='law'?b:b+(hold-b)*(p-.93)/.07);r.value=setting;refresh()})
 }
 }

}
let touch
stage.addEventListener('pointerdown',e=>{touch=e.target.closest('button,a,input')?null:e.clientX})
stage.addEventListener('pointerup',e=>{if(touch!=null&&Math.abs(e.clientX-touch)>55)go(at+Math.sign(touch-e.clientX));touch=null})
function keys(e){
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(e.target.tagName==='INPUT'&&['ArrowLeft','ArrowRight','Home','End','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key))return
 if(e.target.closest?.('button,a')&&[' ','Enter'].includes(e.key))return
 let k=e.key
 if(['ArrowRight','PageDown',' '].includes(k))go((at+1)%slides.length)
 else if(['ArrowLeft','PageUp'].includes(k))go(at-1)
 else if(k==='Home'||k==='End')go(k==='Home'?0:slides.length-1,true)
 else if(k.toLowerCase()==='r')go(at,true)
 else return
 e.preventDefault()
}
document.addEventListener('keydown',keys)
go(0,true)
