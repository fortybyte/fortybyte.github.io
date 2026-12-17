/* Shared local projection controls. The deck owns its state and navigation logic. */
window.ProjectionControls = (() => {
  const chevronLeft = 'M15 5l-7 7 7 7';
  const chevronRight = 'M9 5l7 7-7 7';
  const replay = 'M4 5v5h5M4.5 10a8 8 0 1 1 .5 5';

  function arrow(label, path) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'projection-arrow';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path/></svg>';
    button.querySelector('path').setAttribute('d', path);
    return button;
  }

  function mount({count, goTo, replayAtEnd = false}) {
    if (!Number.isInteger(count) || count < 1 || typeof goTo !== 'function') {
      throw new TypeError('Projection controls require a positive slide count and a goTo function.');
    }

    let current = 0;
    const nav = document.createElement('nav');
    nav.className = 'projection-navigation';
    nav.setAttribute('aria-label', 'Presentation navigation');
    const previous = arrow('Previous slide', chevronLeft);
    const next = arrow('Next slide', chevronRight);
    const track = document.createElement('div');
    track.className = 'projection-seek';
    const range = document.createElement('input');
    range.type = 'range';
    range.dataset.guilloche = 'off';
    range.min = 0;
    range.max = count - 1;
    range.step = 1;
    range.disabled = count === 1;
    range.setAttribute('aria-label', 'Presentation position');
    track.append(range);
    nav.append(previous, next, track);
    document.body.append(nav);

    previous.addEventListener('click', () => goTo(current - 1));
    next.addEventListener('click', () => goTo(current === count - 1 ? 0 : current + 1));
    range.addEventListener('input', () => goTo(range.valueAsNumber));
    range.addEventListener('keydown', event => {
      // Let the range handle its native seek keys, without also stepping the deck.
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End',
           'PageUp', 'PageDown'].includes(event.key)) event.stopPropagation();
    });

    function update(index) {
      if (!Number.isInteger(index) || index < 0 || index >= count) {
        throw new RangeError('Presentation index is outside the deck.');
      }
      current = index;
      const last = current === count - 1;
      const showReplay = last && replayAtEnd && count > 1;
      previous.disabled = current === 0;
      next.disabled = last && !showReplay;
      next.title = showReplay ? 'Replay presentation' : 'Next slide';
      next.setAttribute('aria-label', next.title);
      next.querySelector('path').setAttribute('d', showReplay ? replay : chevronRight);
      range.value = current;
      range.setAttribute('aria-valuetext', 'Slide ' + (current + 1) + ' of ' + count);
      track.style.setProperty('--projection-position', (count === 1 ? 100 : current / (count - 1) * 100) + '%');
    }
    update(0);
    return {update};
  }
  return {mount};
})();
