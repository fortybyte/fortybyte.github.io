(() => {
  'use strict';
  const deck = document.currentScript.dataset.deck;
  const html = document.documentElement;
  html.dataset.deck = deck;
  const controls = window.courseControls;
  const send = (type, data) => controls.send(window.parent, type, data);
  const nativeCount = deck === 'omega-and-lambda' ? slides.length : scenes.length;
  let native = 0;

  function paint(request) {
    const i = request.native === 'credits' ? nativeCount - 1 : request.native - 1;
    if (!Number.isInteger(i) || i < 0 || i >= nativeCount) {
      send('failure', {message:'Slide ' + request.native + ' is unavailable in ' + deck, serial:request.serial});
      return;
    }
    native = i + 1;
    html.dataset.native = native;
    const replay = request.replay === true;
    switch (deck) {
      case 'omega-and-lambda':
      case 'cosmic-fluids':
        show(i, replay);
        break;
      case 'cosmological-parameters':
        if (replay) {
          demonstrated.delete(scenes[i].key);
          filmShown = false;
          at = i - 1;
        }
        openScene(i);
        break;
      case 'dynamics-of-the-universe':
        if (replay) current = i - 1;
        go(i);
        break;
      case 'redshift-and-cosmic-age':
        go(i);
        break;
      default:
        go(i, replay);
    }
    if (request.native === 'credits') {
      for (const link of document.querySelectorAll('a[href]')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
    }
    const cue = deck === 'omega-and-lambda' ? cues[i] : scenes[i].notes;
    send('painted', {deck, native, serial:request.serial, cue:cue || ''});
  }

  function pauseDemonstration() {
    if (deck === 'omega-and-lambda') { window.pause?.(); return; }
    if (deck === 'cosmological-parameters') toggleFilm();
    else if (deck === 'dynamics-of-the-universe') togglePlayback();
    else if (typeof keys === 'function') keys('p');
  }

  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.data?.channel !== controls.channel) return;
    if (event.data.type === 'paint') paint(event.data);
    else if (event.data.type === 'pause') pauseDemonstration();
  });

  // Capture before standalone document listeners, preserving native range and link actions.
  window.addEventListener('keydown', event => {
    const action = controls.keyAction(event);
    if (!action) {
      // Let the focused control receive its key and browser default while keeping
      // the original presentation's document shortcuts from following it.
      if (event.target.closest?.('input, select, button, a, textarea')) {
        event.target.addEventListener('keydown', key => key.stopPropagation(), {once:true});
      }
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    send('action', {action});
  }, true);

  let start = null;
  const interactive = target => target.closest?.('a, button, input, select, textarea, label, video[controls]');
  function filmIsShowing() {
    if (deck === 'omega-and-lambda') return slides[native - 1]?.querySelector('video');
    return scenes[native - 1]?.film;
  }
  window.addEventListener('click', event => {
    if (event.target.closest?.('#film-stage')) event.stopPropagation();
  }, true);
  window.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || interactive(event.target)) return;
    start = {x:event.clientX, y:event.clientY, id:event.pointerId};
    event.stopPropagation();
  }, true);
  window.addEventListener('pointercancel', () => { start = null; }, true);
  window.addEventListener('pointerup', event => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    start = null;
    event.stopPropagation();
    if (interactive(event.target) || window.getSelection()?.toString()) return;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      send('action', {action:dx < 0 ? 'next' : 'previous'});
    } else if (Math.hypot(dx, dy) < 12) {
      if (event.clientX < innerWidth / 3) send('action', {action:'previous'});
      else if (event.clientX > 2 * innerWidth / 3) send('action', {action:'next'});
      else if (filmIsShowing()) pauseDemonstration();
    }
  }, true);
  for (const type of ['touchstart','touchend']) {
    window.addEventListener(type, event => event.stopPropagation(), {capture:true,passive:true});
  }
  send('ready', {deck});
})();
