(() => {
  'use strict';
  const parts = window.courseParts;
  const controls = window.courseControls;
  const get = id => document.getElementById(id);
  const slides = parts.flatMap((part, chapter) => part.slides.map(slide => ({...slide, chapter})));
  const count = slides.length + 1;
  const topics = {
    'redshift-and-cosmic-age':'Quasar spectroscopy, redshift and cosmic age',
    'flrw-proper-distance':'FLRW geometry and distance',
    'cosmic-fluids':'Stress, pressure and the microwave background',
    'omega-and-lambda':'Density fractions and the cosmological constant',
    'dynamics-of-the-universe':'Stellar ages and cosmic dynamics',
    'cosmic-turning-point':'The transition to accelerated expansion',
    'cosmological-parameters':'Supernova observations and cosmological parameters',
    'de-sitter-space':'Signals and horizons in de Sitter space'
  };
  const used = [...new Set(slides.map(s => s.deck))];
  const scrubber = get('progress');
  scrubber.max = count;
  let position = 1, detail = '', frame = null, frameDeck = '', ready = false;
  let speaker = null, serial = 0, cue = '';
  const name = 'cosmology-course-notes-' + Math.random().toString(36).slice(2);
  const send = (target, type, data) => controls.send(target, type, data);

  for (const slug of used) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#sources/' + slug;
    link.textContent = topics[slug];
    item.append(link);
    get('source-list').append(item);
  }

  function tellSpeaker() {
    if (!speaker || speaker.closed) return;
    send(speaker,'notes-state',{position, detail, cue, topic:topics[detail] || ''});
  }
  function showNotes() {
    if (speaker && !speaker.closed) { speaker.close(); speaker = null; return; }
    speaker = window.open('notes.html', name, 'popup,width=740,height=790');
    speaker?.focus();
  }
  function recordHash(hash) {
    if (location.hash !== hash) history.replaceState(null,'',hash);
  }
  function paint(replay = false) {
    const native = detail ? 'credits' : slides[position - 1].n;
    send(frame.contentWindow,'paint',{native, serial, replay});
  }
  function discardFrame() {
    if (frame) frame.remove();
    frame = null;
    frameDeck = '';
    ready = false;
  }

  function navigate(value, topic = '', replay = false) {
    const n = Math.max(1, Math.min(count, Math.round(value)));
    if (!Number.isFinite(n) || (topic && !used.includes(topic))) return;
    position = n;
    detail = n === count ? topic : '';
    const index = position === count && !detail;
    const slide = slides[position - 1];
    const slug = detail || slide?.deck || '';
    const label = slide?.label || (detail ? topics[detail] : 'Sources and figure credits');
    cue = index ? 'Select a topic to read the full source and media credits. Press End or Escape to return here from a credit page.' : '';
    serial++;
    document.documentElement.dataset.ready = index ? 'true' : 'false';
    document.body.dataset.deck = slug;
    document.body.dataset.native = '';
    scrubber.value = position;
    scrubber.style.setProperty('--done', 100 * (position - 1) / (count - 1) + '%');
    scrubber.setAttribute('aria-valuetext', position + ' of ' + count + ' · ' + label);
    get('sources').hidden = !index;
    get('source-back').hidden = !detail;
    get('error').hidden = true;
    recordHash(detail ? '#sources/' + detail : '#' + position);
    tellSpeaker();
    if (index) { discardFrame(); return; }
    if (frameDeck === slug) {
      frame.title = label;
      if (ready) paint(replay);
      return;
    }
    discardFrame();
    frameDeck = slug;
    frame = document.createElement('iframe');
    frame.id = 'projection';
    frame.title = label;
    frame.className = 'loading';
    frame.src = 'decks/' + slug + '/index.html';
    get('stage').append(frame);
  }

  function fromHash() {
    const hash = location.hash.slice(1);
    const topic = hash.startsWith('sources/') ? hash.slice(8) : '';
    if (used.includes(topic)) navigate(count, topic);
    else if (hash === 'sources') navigate(count);
    else navigate(/^\d+$/.test(hash) ? Number(hash) : 1);
  }
  function act(action) {
    switch (action) {
      case 'next': if (detail) navigate(count); else if (position < count) navigate(position + 1); break;
      case 'previous': if (detail) navigate(count); else if (position > 1) navigate(position - 1); break;
      case 'first': navigate(1); break;
      case 'last': navigate(count); break;
      case 'replay': navigate(position,detail,true); break;
      case 'pause': if (ready && frame) send(frame.contentWindow,'pause'); break;
      case 'notes': showNotes(); break;
      case 'escape':
        if (detail) navigate(count);
        else if (speaker && !speaker.closed) speaker.close();
        break;
    }
  }

  window.addEventListener('message', event => {
    const data = event.data;
    if (data?.channel !== controls.channel) return;
    if (frame && event.source === frame.contentWindow) {
      if (data.type === 'ready' && data.deck === frameDeck) { ready = true; paint(); }
      if (data.type === 'painted' && data.serial === serial && data.deck === frameDeck) {
        frame.classList.remove('loading');
        document.body.dataset.native = data.native;
        document.documentElement.dataset.ready = 'true';
        cue = detail ? data.cue : (slides[position - 1].cue ?? data.cue);
        tellSpeaker();
      }
      if (data.type === 'action') act(data.action);
      if (data.type === 'failure' && data.serial === serial) {
        get('error').textContent = data.message;
        get('error').hidden = false;
      }
      return;
    }
    if (!speaker || speaker.closed || event.source !== speaker) return;
    if (data.type === 'notes-ready') tellSpeaker();
    if (data.type === 'action') act(data.action);
    if (data.type === 'jump') navigate(data.position);
  });
  window.addEventListener('keydown', event => {
    const action = controls.keyAction(event);
    if (action) { event.preventDefault(); act(action); }
  });
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('pagehide', () => { if (speaker && !speaker.closed) speaker.close(); });
  scrubber.addEventListener('input', () => navigate(Number(scrubber.value)));
  get('source-back').addEventListener('click', () => navigate(count));
  fromHash();
})();
