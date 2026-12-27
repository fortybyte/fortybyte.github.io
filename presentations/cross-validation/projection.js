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

  function mountBoard(onBoardChange) {
    const board = document.createElement('dialog');
    board.className = 'projection-board';
    board.setAttribute('aria-label', 'Drawing board. W for white, B to return to the slide.');
    const canvas = document.createElement('canvas');
    board.append(canvas);
    document.body.append(board);
    board.oncancel = event => event.preventDefault();
    for (const type of ['click', 'dblclick', 'pointerdown', 'pointermove', 'pointerup',
                        'touchstart', 'touchmove', 'touchend', 'wheel']) {
      board.addEventListener(type, event => event.stopPropagation());
    }

    let ink = null, stroke = null;
    function draw(event) {
      const x = event.offsetX * canvas.width / canvas.clientWidth;
      const y = event.offsetY * canvas.height / canvas.clientHeight;
      ink.beginPath();
      if (stroke) {
        ink.moveTo(stroke.x, stroke.y);
        ink.lineTo(x, y);
        ink.stroke();
      } else {
        ink.arc(x, y, ink.lineWidth / 2, 0, 2 * Math.PI);
        ink.fill();
      }
      stroke = {id: event.pointerId, x, y};
    }
    canvas.onpointerdown = event => {
      if (!visible || stroke || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      draw(event);
    };
    canvas.onpointermove = canvas.onpointerup = event => {
      if (event.pointerId === stroke?.id) draw(event);
    };
    canvas.onlostpointercapture = canvas.onpointercancel = event => {
      if (event.pointerId === stroke?.id) stroke = null;
    };

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, fade;
    function toggle() {
      const from = board.open ? getComputedStyle(board).opacity : 0;
      if (fade) {
        fade.onfinish = null;
        fade.cancel();
      }
      visible = !visible;
      stroke = null;
      if (visible && !board.open) {
        board.showModal();
        if (!ink) {
          const scale = Math.min(devicePixelRatio, 2);
          canvas.width = Math.ceil(canvas.clientWidth * scale);
          canvas.height = Math.ceil(canvas.clientHeight * scale);
          ink = canvas.getContext('2d');
          ink.fillStyle = ink.strokeStyle = '#fff';
          ink.lineCap = 'round';
          ink.lineWidth = 3 * scale;
        }
        onBoardChange?.(true);
      }
      function finish() {
        if (visible) return;
        board.close();
        onBoardChange?.(false);
      }
      if (reduced.matches) return finish();
      fade = board.animate({opacity: [from, visible ? 1 : 0]},
                           {duration: 240, easing: 'ease-in-out', fill: 'forwards'});
      fade.onfinish = finish;
    }

    function handleBoardKey(event) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) {
        if (board.open) event.stopImmediatePropagation();
        return board.open;
      }
      const key = event.key.toLowerCase();
      const target = event.target;
      if (!board.open && (key !== 'b' || target?.isContentEditable ||
          target?.closest?.('textarea, select, input:not([type="range"]), [role="textbox"]'))) return false;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat && key === 'b') toggle();
      if (visible && key === 'w') board.classList.add('is-white');
      return true;
    }
    window.addEventListener('keydown', handleBoardKey, true);
    return {board, handleBoardKey};
  }

  function mount({count, goTo, replayAtEnd = false, onBoardChange}) {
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
    const {board, handleBoardKey} = mountBoard(onBoardChange);
    return {update, get boardOpen() { return board.open; }, handleBoardKey};
  }
  return {mount};
})();
