'use strict';
const $=s=>document.querySelector(s),D=window.OthelloCompanion, names=['Opening','Read one legal move','Find one certified bound','Choose a new window','What is exact?','Early corner','Late corner','Limits'], pages=names.length;
let i=0,seen=false,tested=false,beta=0;
const fig=$('#board'), pane=$('#stage'), nav=['A','B','C','D','E','F','G','H'];
const coordinate=k=>nav[k%8]+(1+Math.floor(k/8));
const moveFor=[1738,1738,1738,1738,1738,1756,1796,1738];
const dirs=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
function flips(b,j,side){
 if(b[j]!=='.')return [];
 const other=side==='#'?'o':'#', out=[];
 for(const [a,c] of dirs){
   let y=(j>>3)+a,x=(j%8)+c,run=[];
   while(y>=0&&y<8&&x>=0&&x<8&&b[y*8+x]===other){run.push(y*8+x);y+=a;x+=c;}
   if(y>=0&&y<8&&x>=0&&x<8&&b[y*8+x]===side)out.push(...run);
 }
 return out;
}
function move(b,j,side,fs=flips(b,j,side)){
 const m=b.split('');for(const k of [j,...fs])m[k]=side;return m.join('');
}
const legalMoves=(b,side)=>Array.from({length:64},(_,j)=>[j,flips(b,j,side)]).filter(v=>v[1].length);
const exactCache=new Map();
function exact(board,side,passed=false){
 const key=side+passed+board;
 if(exactCache.has(key))return exactCache.get(key);
 const children=legalMoves(board,side), other=side==='#'?'o':'#';
 const val=children.length?Math[side==='#'?'max':'min'](...children.map(([j,f])=>exact(move(board,j,side,f),other))):
   passed?Array.from(board).reduce((n,c)=>n+(c==='#'?1:c==='o'?-1:0),0):exact(board,other,true);
 exactCache.set(key,val);return val;
}
const initial=D[1738].board, opened=legalMoves(initial,'#')[0][0], blackResult=move(initial,opened,'#');
const witness=legalMoves(blackResult,'o').map(([reply,f])=>{
 const b=move(blackResult,reply,'o',f);
 return {reply,board:b,children:legalMoves(b,'#').map(([j,m])=>[j,exact(move(b,j,'#',m),'o')])};
}).find(q=>q.children.length>1&&q.children[0][1]<Math.max(...q.children.map(a=>a[1])));
const low=witness.children[0][1], upper=Math.max(...witness.children.map(a=>a[1]));
beta=low+2;
const sign=n=>n>=0?'+'+n:String(n).replace('-','−');
function picture(){
 const d=D[moveFor[i]],board=i===1&&seen?blackResult:i===2||i===3?witness.board:d.board; const ss=['<rect x="45" y="32" width="423" height="423" rx="1" fill="#284333" stroke="#8fab97"/>'];
 for(let j=0;j<8;j++){ss.push('<text x="'+(71+j*53)+'" y="24" text-anchor="middle" fill="#b9d1be" font-family="system-ui" font-size="17">'+nav[j]+'</text>');ss.push('<text x="32" y="'+(64+j*53)+'" text-anchor="middle" fill="#b9d1be" font-family="system-ui" font-size="17">'+(j+1)+'</text>');if(j>0)ss.push('<path d="M'+(45+j*53)+' 32v423M45 '+(32+j*53)+'h423" stroke="#688574" fill="none"/>')}
 const legal=i===1&&seen?new Map(legalMoves(board,'o').map(([j])=>[j,null])):i===2||i===3?new Map(witness.children):new Map(d.moves);
 for(let j=0;j<64;j++){
  const v=board[j], x=71+(j%8)*53, y=58+Math.floor(j/8)*53;
  if(v==='.'&&!legal.has(j)){continue;}
  if(v==='.')ss.push('<circle cx="'+x+'" cy="'+y+'" r="5" fill="#ffd54a"/>');
  else ss.push('<circle cx="'+x+'" cy="'+y+'" r="19" fill="'+(v==='#'?'#101817':'#f2f0de')+'" stroke="'+(v==='#'?'#709080':'#777251')+'"/>');
  if(seen&&i===4&&legal.get(j)===d.exact)ss.push('<circle cx="'+x+'" cy="'+y+'" r="19" fill="none" stroke="#ffd54a" stroke-width="3"/>')
 }
 if(i===1&&seen){
   const pt=j=>[71+(j%8)*53,58+Math.floor(j/8)*53];
   for(const [a,c] of dirs){
     let y=(opened>>3)+a,x=(opened%8)+c, run=[];
     while(y>=0&&y<8&&x>=0&&x<8&&initial[y*8+x]==='o'){run.push(y*8+x);y+=a;x+=c;}
     if(!run.length||y<0||y>=8||x<0||x>=8||initial[y*8+x]!=='#')continue;
     const e=pt(y*8+x), o=pt(opened);
     ss.push('<path d="M'+o.join(' ')+'L'+e.join(' ')+'" stroke="#9ad9bc" stroke-width="3" fill="none" stroke-dasharray="4 5"/>');
     ss.push('<circle cx="'+e[0]+'" cy="'+e[1]+'" r="22" fill="none" stroke="#91d4bd" stroke-width="3"/>');
     for(const j of run) {
       const a=pt(j);ss.push('<circle cx="'+a[0]+'" cy="'+a[1]+'" r="23" fill="none" stroke="#ffd54a" stroke-width="4"/>');
     }
   }
 }
 fig.innerHTML=ss.join('');
 const where=i===1&&seen?'White to move':i===2||i===3?'Black after '+coordinate(opened)+' and '+coordinate(witness.reply):'Black to move';
 $('#board-label').textContent=(i===0?'':'Synthetic game '+moveFor[i]+'. '+where+'.');
}
const step=(e)=>{i=Math.min(pages-1,Math.max(0,e));seen=false;tested=false;render();};
function resultText(){
 const d=D[moveFor[i]];
 if(i===4)return '<p class="numbers"><span class="number">+'+d.exact+'</span> exact discs <span class="number">+'+d.naive+'</span> mistaken exact-cache result</p><p class="moves">'+d.moves.map(([n,v])=>coordinate(n)+' '+(v>=0?'+':'')+v).join(' · ')+'</p>';
 return '<p class="numbers"><span class="number">'+d.plain.toLocaleString()+'</span> row-first visits <span class="number">'+d.corner.toLocaleString()+'</span> corner-first visits</p><p>Both prove the same result: Black by '+d.exact+' discs.</p>';
}
function ask(){
 pane.querySelector('#reveal')?.addEventListener('click',()=>{
  seen=true;picture();
  $('#answer').innerHTML=i===1?'<p class="numbers">Flipped: '+flips(initial,opened,'#').map(coordinate).join(', ')+'</p><p>Teal marks the original Black discs that close each run.</p>':
    i===2?'<p class="numbers">'+coordinate(witness.children[0][0])+' guarantees Black '+sign(low)+'.</p><p>This is one legal result, not the node value.</p>':
    i===3?'<p class="numbers">Exact after opening all replies: '+sign(upper)+'</p><p>'+witness.children.map(([j,v])=>coordinate(j)+' '+sign(v)).join(', ')+'</p>':resultText();
  $('#reveal').disabled=true;
 });
}
function threshold(){
 const ans=$('#beta-answer'),n=$('#beta-value');if(!ans||!n)return;n.value=String(beta);n.textContent=String(beta);
 if(!tested){ans.textContent='';return;}
 ans.textContent=beta<=low?'Yes. '+sign(low)+' reaches '+sign(beta)+'.':'Not yet. '+sign(low)+' does not reach '+sign(beta)+'.';
}
function render(){
 picture();$('#position').textContent=(i+1)+' / '+pages;pane.dataset.beat=String(i+1);
 $('#back').disabled=i===0;$('#next').disabled=i===pages-1;
 const p=$('#progress');p.style.setProperty('--p',((i+1)/pages*100)+'%');p.setAttribute('aria-valuenow',i+1);
 if(i===0)pane.innerHTML='<h1>What a Cutoff Knows</h1>';
 else if(i===1){
   pane.innerHTML='<h2>What flips at '+coordinate(opened)+'?</h2><p>Follow a row, column, or diagonal until Black closes a run of White discs.</p><button id="reveal">Show the flipped discs</button><div id="answer" class="placeholder" aria-live="polite"></div>';ask()
 }
 else if(i===2){
   pane.innerHTML='<h2>What can Black already prove?</h2><p>Open the first legal branch. A positive score favors Black.</p><button id="reveal">Open '+coordinate(witness.children[0][0])+'</button><div id="answer" class="placeholder" aria-live="polite"></div>';ask()
 }
 else if(i===3){
   pane.innerHTML='<h2>Would that branch justify stopping?</h2><p>Black has one result of '+sign(low)+'. A new window asks a different question.</p><label for="beta">Stop when at least: <output id="beta-value" for="beta"></output></label><input id="beta" type="range" min="'+(low-4)+'" max="'+(upper+4)+'" step="1" value="'+beta+'"><button id="test-threshold">Check the bound</button><p id="beta-answer" class="notice" aria-live="polite"></p><button id="reveal">Open the other branches</button><div id="answer" class="placeholder" aria-live="polite"></div>';
   $('#beta').addEventListener('input',e=>{beta=Number(e.target.value);threshold()});
  $('#test-threshold').addEventListener('click',()=>{tested=true;threshold()});threshold();ask();
 }
 else if(i===4){pane.innerHTML='<h2>Can a cutoff invent two discs?</h2><p>Return to the original position. One cache saves bounds; the other treats every cutoff as exact.</p><button id="reveal">Reveal scores</button><div id="answer" class="placeholder" aria-live="polite"></div>';ask()}
 else if(i===5||i===6){pane.innerHTML='<h2>'+(i===5?'What if we search the corner first?':'Must the corner help again?')+'</h2><p>The cutoff rules stay fixed. Only the order changes.</p><button id="reveal">Compare node visits</button><div id="answer" class="placeholder" aria-live="polite"></div>';ask()}
 else pane.innerHTML='<h2>Keep what you actually proved.</h2><p class="lead">A bound can save work. Mistaking it for an exact score can change the answer.</p><p>These boards are synthetic. Counts are visited calls, not clock time.</p><p><a href="dataset.html">Methods and references</a></p>';

}
$('#back').addEventListener('click',()=>step(i-1));$('#next').addEventListener('click',()=>step(i+1));
window.addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey||e.target?.tagName==='INPUT')return;if(e.key==='ArrowRight'){e.preventDefault();step(i+1)}if(e.key==='ArrowLeft'){e.preventDefault();step(i-1)}if(e.key==='Home'){e.preventDefault();step(0)}if(e.key==='End'){e.preventDefault();step(pages-1)}if(e.key.toLowerCase()==='r'){e.preventDefault();step(i)}});
window.OthelloLesson={rootCheck:()=>exact(initial,'#')===D[1738].exact,go:step};
render();
