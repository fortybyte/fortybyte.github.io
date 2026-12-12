const $=id=>document.getElementById(id);
const definitions={sample:['Point budget',48,3090,1,480],voxel:['Cell width (cm)',2,16,1,7],neighbors:['Radius (cm)',3,25,1,12]};
const equations={grid:String.raw`\mathbf v=\left\lfloor\frac{\mathbf p-\mathbf o}{s}\right\rfloor`,mlp:String.raw`h_i=W_2\,\mathrm{ReLU}(W_1p_i+b_1)+b_2`,poolAfter:String.raw`g_c=\max_i h_{ic}`,residual:String.raw`y=h+F(h)`,metric:String.raw`\mathrm{IoU}=\frac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FP}+\mathrm{FN}}`};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let slideIndex=0,animation=0,notesWin=null,currentValue=0;
ctx.scale(2,2);
function renderFigure(){drawFigure(slides[slideIndex].mode,currentValue);}
function updateValue(v){currentValue=v;const slider=$('variable');if(slider){slider.value=v;$('value').textContent=v.toLocaleString();}renderFigure();}
function cancelDemo(){cancelAnimationFrame(animation);animation=0;}
function demo(spec){
  if(reduced.matches)return;
  const start=performance.now(),duration=2300;
  function frame(now){const t=Math.min(1,(now-start)/duration), a=spec[1],b=spec[2],end=spec[4];
    const value=t<.6?a+(b-a)*t/.6:b+(end-b)*(t-.6)/.4;
    updateValue(Math.round(value));if(t<1)animation=requestAnimationFrame(frame);
  }
  animation=requestAnimationFrame(frame);
}
function notes(){
  if(!notesWin||notesWin.closed) return;
  const s=slides[slideIndex],d=notesWin.document;
  d.title='Presenter notes';d.body.replaceChildren();
  d.body.style='background:#111;color:#eee;font:22px/1.55 system-ui;padding:4vw;max-width:850px';
  const section=d.createElement('small');section.textContent=(slideIndex+1)+' / '+slides.length;d.body.append(section);
  const h=d.createElement('h1');h.textContent=s.title;d.body.append(h);
  const p=d.createElement('p');p.textContent=s.notes;d.body.append(p);
  s.refs.forEach(i=>{const a=d.createElement('a');a.href=sources[i][3];a.textContent=sources[i][0]+' — '+sources[i][1];a.target='_blank';a.style='color:#79ddd2;display:block';d.body.append(a);});
  const keys=d.createElement('p');keys.textContent='← / → or Space to advance. R replays the current step. Drag the bottom bar to jump.';d.body.append(keys);
  notesWin.onkeydown=key;
}
function openNotes(){notesWin=window.open('','pointCloudPresenter','width=820,height=680');notes();}
function go(i,animate=true){
  cancelDemo();slideIndex=Math.max(0,Math.min(slides.length-1,i));const s=slides[slideIndex],isRef=s.mode==='refs';
  history.replaceState(null,'','#'+(slideIndex+1));document.title=s.title+' · Point-cloud learning';
  $('progress').max=slides.length;$('progress').value=slideIndex+1;$('progress').setAttribute('aria-valuetext',s.title);
  $('progress').style.setProperty('--p',slideIndex/(slides.length-1)*100+'%');
  $('figure').hidden=isRef;$('copy').hidden=isRef;$('references').hidden=!isRef;
  if(isRef){
    $('references').innerHTML='<h1>Tutorials and original papers</h1><div class="refs"></div><p>The figures use an original synthetic chair. Feature scores and predictions are illustrative.</p>';
    sources.forEach(([venue,title,author,url])=>{const block=document.createElement('div');const who=document.createElement('span');who.textContent=venue+' · '+author;const a=document.createElement('a');a.href=url;a.textContent=title;a.target='_blank';a.rel='noopener';block.append(who,a);$('references').querySelector('.refs').append(block);});
  } else {
    document.querySelector('h1').textContent=s.mode==='cover'?s.title:s.tag;$('body').textContent=s.body;
    $('formula').replaceChildren();if(equations[s.mode])katex.render(equations[s.mode],$('formula'),{displayMode:true});
    $('detail').replaceChildren();$('controls').replaceChildren();
    if(s.mode==='rows')$('detail').innerText='(x, y, z) in meters\n'+cloud.slice(0,3).map((q,i)=>'ABC'[i]+'     ('+q.p.map(n=>n.toFixed(3)).join(', ')+')').join('\n');
    if(s.mode==='sample')$('detail').innerText='Check units and coordinate frames first. Sample coordinates and labels with the same indices.';
    if(s.mode==='grid')$('detail').innerText='A    (0.12, 0.07, 0.43) m\nB    (0.19, 0.02, 0.49) m\nGrid origin    (0, 0, 0) m';
    if(s.mode==='voxel')$('detail').innerText='In a 1 m cube, a dense grid holds 1,000 cells at 10 cm or 8,000 cells at 5 cm.';
    if(s.mode==='parts')$('detail').innerText='Colors show the reference part labels.';
    if(s.mode==='poolAfter'){$('controls').innerHTML='<button id="shuffle">Shuffle rows</button>';$('shuffle').onclick=()=>{shuffled=!shuffled;renderFigure();};}
    else shuffled=false;
    const spec=definitions[s.mode];currentValue=spec?spec[4]:0;
    if(spec){$('controls').innerHTML='<label for="variable">'+spec[0]+' &nbsp; <output id="value"></output></label><input type="range" id="variable">';
      const a=$('variable');[a.min,a.max,a.step]=spec.slice(1,4);a.onpointerdown=cancelDemo;a.onkeydown=cancelDemo;a.oninput=()=>{cancelDemo();updateValue(Number(a.value));};updateValue(currentValue);if(animate)demo(spec);}
    else renderFigure();
  } notes();
}
function key(e){if(e.target?.matches?.('input,button,a')&&['ArrowLeft','ArrowRight',' ','Home','End','Enter'].includes(e.key))return;
  if(['ArrowRight','ArrowDown',' ','PageDown'].includes(e.key)){e.preventDefault();go(slideIndex+1);}
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();go(slideIndex-1);}
  else if(e.key==='Home'){e.preventDefault();go(0);}else if(e.key==='End'){e.preventDefault();go(slides.length-1);}
  else if(e.key.toLowerCase()==='n')openNotes();else if(e.key.toLowerCase()==='r')go(slideIndex);
}
$('prev').onclick=()=>go(slideIndex-1);$('next').onclick=()=>go(slideIndex+1);$('replay').onclick=()=>go(slideIndex);$('notes').onclick=openNotes;
$('progress').oninput=e=>go(+e.target.value-1,false);document.addEventListener('keydown',key);window.onhashchange=()=>go((parseInt(location.hash.slice(1))||1)-1,false);
go((parseInt(location.hash.slice(1))||1)-1,false);document.fonts.ready.then(renderFigure);
