'use strict';
const $=s=>document.querySelector(s),D=window.OthelloCompanion, names=['Opening','What is exact?','Try a new window','Early corner','Late corner','Limits'], pages=6;
let i=0,seen=false, beta=7;
const fig=$('#board'), pane=$('#stage'), low=4, nav=['A','B','C','D','E','F','G','H'];
const coordinate=k=>nav[k%8]+(1+Math.floor(k/8));
const moveFor=[1738,1738,1738,1756,1796,1738];
function picture(){
 const d=D[moveFor[i]]; const ss=['<rect x="45" y="32" width="423" height="423" rx="1" fill="#284333" stroke="#8fab97"/>'];
 for(let j=0;j<8;j++){ss.push('<text x="'+(71+j*53)+'" y="24" text-anchor="middle" fill="#b9d1be" font-family="system-ui" font-size="17">'+nav[j]+'</text>');ss.push('<text x="32" y="'+(64+j*53)+'" text-anchor="middle" fill="#b9d1be" font-family="system-ui" font-size="17">'+(j+1)+'</text>');if(j>0)ss.push('<path d="M'+(45+j*53)+' 32v423M45 '+(32+j*53)+'h423" stroke="#688574" fill="none"/>')}
 const legal=new Map(d.moves);
 for(let j=0;j<64;j++){
  const v=d.board[j], x=71+(j%8)*53, y=58+Math.floor(j/8)*53;
  if(v==='.'&&!legal.has(j)){continue;}
  if(v==='.')ss.push('<circle cx="'+x+'" cy="'+y+'" r="5" fill="#ffd54a"/>');
  else ss.push('<circle cx="'+x+'" cy="'+y+'" r="19" fill="'+(v==='#'?'#101817':'#f2f0de')+'" stroke="'+(v==='#'?'#709080':'#777251')+'"/>');
  if(seen&&i===1&&legal.get(j)===d.exact)ss.push('<circle cx="'+x+'" cy="'+y+'" r="19" fill="none" stroke="#ffd54a" stroke-width="3"/>')
 }
 fig.innerHTML=ss.join('');
 $('#board-label').textContent='Synthetic game '+moveFor[i]+' · Black to move · Eight empty squares';
}
const step=(e)=>{i=Math.min(pages-1,Math.max(0,e));seen=false;render();};
function resultText(){
 const d=D[moveFor[i]];
 if(i===1)return '<p class="numbers"><span class="number">+'+d.exact+'</span> exact discs <span class="number">+'+d.naive+'</span> mistaken exact-cache result</p><p class="moves">'+d.moves.map(([n,v])=>coordinate(n)+' '+(v>=0?'+':'')+v).join(' · ')+'</p>';
 return '<p class="numbers"><span class="number">'+d.plain.toLocaleString()+'</span> row-first visits <span class="number">'+d.corner.toLocaleString()+'</span> corner-first visits</p><p>Both prove the same result: Black by '+d.exact+' discs.</p>';
}
function ask(){
 pane.querySelector('#reveal')?.addEventListener('click',()=>{
  seen=true;picture(); $('#answer').innerHTML=resultText();$('#reveal').disabled=true;
 });
}
function threshold(){
 const ans=$('#beta-answer'),n=$('#beta-value');if(!ans||!n)return;n.value=String(beta);n.textContent=String(beta);
 ans.textContent=beta<=low?'The bound clears β. You can cut off.':'The bound does not clear β. Keep searching.';
}
function render(){
 picture();$('#position').textContent=(i+1)+' / '+pages;
 $('#back').disabled=i===0;$('#next').disabled=i===pages-1;
 const p=$('#progress');p.style.setProperty('--p',((i+1)/pages*100)+'%');p.setAttribute('aria-valuenow',i+1);
 if(i===0)pane.innerHTML='<p class="eyebrow">Synthetic companion</p><h1>What a Cutoff Knows</h1><p class="lead">A lower bound is not an exact answer.</p>';
 else if(i===1){pane.innerHTML='<p class="eyebrow">Same new board, two caches</p><h2>Can a cutoff invent two discs?</h2><p>One cache records bounds; the other records every cutoff as an exact score.</p><button id="reveal">Reveal scores</button><div id="answer" class="placeholder" aria-live="polite"></div>';ask()}
 else if(i===2){
  pane.innerHTML='<p class="eyebrow">Independent proof toy</p><h2>Can lower bound +4 clear β?</h2><p>It guarantees +4 or more. Test cutoff thresholds, not a claim of exactness.</p><label for="beta">Threshold β: <output id="beta-value" for="beta"></output></label><input id="beta" type="range" min="-3" max="10" step="1" value="'+beta+'"><p id="beta-answer" class="notice" aria-live="polite"></p>';
  $('#beta').addEventListener('input',e=>{beta=Number(e.target.value);threshold()});threshold();
 }
 else if(i===3||i===4){pane.innerHTML='<p class="eyebrow">Safe cache · '+(i===3?'First example':'Different synthetic game')+'</p><h2>'+(i===3?'What if we search the corner first?':'Must the corner help again?')+'</h2><p>Both searches use the same cutoff rules. Only the order changes.</p><button id="reveal">Compare node visits</button><div id="answer" class="placeholder" aria-live="polite"></div>';ask()}
 else pane.innerHTML='<p class="eyebrow">Takeaway</p><h2>Keep what you actually proved.</h2><p class="lead">Bounds change work. Mistaking them for exact values can change the answer.</p><p>These boards were generated independently, not taken from a game archive. Counts are visited calls, not time.</p><p><a href="dataset.html">What was measured</a> · <a href="../../#advanced-samples">All advanced samples</a></p>';
}
$('#back').addEventListener('click',()=>step(i-1));$('#next').addEventListener('click',()=>step(i+1));
window.addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey||e.target?.tagName==='INPUT')return;if(e.key==='ArrowRight'){e.preventDefault();step(i+1)}if(e.key==='ArrowLeft'){e.preventDefault();step(i-1)}});
render();
