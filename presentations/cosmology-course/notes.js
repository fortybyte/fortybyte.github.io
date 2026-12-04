(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const parts = [...window.courseParts, {title:'Sources and figure credits', bridge:'', slides:[{label:'Source index'}]}];
  let cursor = 1;
  const starts = parts.map(part => { const start = cursor; cursor += part.slides.length; return start; });
  const count = cursor - 1;
  const slides = parts.flatMap(part => part.slides);
  const controls = window.courseControls;
  const send = (type, data = {}) => controls.send(window.opener,type,data);
  for (const [i,part] of parts.entries()) get('chapter').add(new Option(part.title,String(i)));
  let activeChapter = -1;

  function update(data) {
    const pos = data.position;
    const chapter = starts.findLastIndex(start => start <= pos);
    const part = parts[chapter];
    if (!part) return;
    if (chapter !== activeChapter) {
      activeChapter = chapter;
      get('chapter').value = chapter;
      get('slide').replaceChildren();
      part.slides.forEach((slide,i) => get('slide').add(new Option(slide.label,String(starts[chapter]+i))));
    }
    get('slide').value = pos;
    get('place').textContent = 'Presenter notes · ' + pos + ' of ' + count;
    get('title').textContent = data.topic || slides[pos - 1].label;
    get('bridge').textContent = part.bridge;
    get('handoff').hidden = !part.bridge || pos !== starts[chapter];
    get('cue').textContent = data.cue;
    get('up-next').textContent = slides[pos] ? 'Next · ' + slides[pos].label : '';
    document.querySelector('[data-action="previous"]').disabled = pos === 1;
    document.querySelector('[data-action="next"]').disabled = pos === count && !data.detail;
  }
  get('chapter').addEventListener('change', event => send('jump',{position:starts[Number(event.target.value)]}));
  get('slide').addEventListener('change', event => send('jump',{position:Number(event.target.value)}));
  get('actions').addEventListener('click', event => {
    const action = event.target.closest('button')?.dataset.action;
    if (action) send('action',{action});
  });
  window.addEventListener('message', event => {
    if (event.source === window.opener && event.data?.channel === controls.channel && event.data.type === 'notes-state') update(event.data);
  });
  window.addEventListener('keydown', event => {
    const action = controls.keyAction(event);
    if (!action) return;
    event.preventDefault();
    if (action === 'notes' || action === 'escape') window.close();
    else send('action',{action});
  });
  if (window.opener) send('notes-ready');
  else get('cue').textContent = 'Open the course and press N to connect these notes to the projection.';
})();
