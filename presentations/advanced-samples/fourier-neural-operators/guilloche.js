// Apsis • Guilloché / C2. The native range owns focus, values, events and hit testing.
(() => {
  'use strict';
  if (document.getElementById('apsis-guilloche-style')) return;
  const sheet = document.createElement('style');
  sheet.id = 'apsis-guilloche-style';
  sheet.textContent = [
    '@media (forced-colors:none){',
    'input[type=range][data-guilloche-ready]{',
    'appearance:none;-webkit-appearance:none;background:var(--g-image) center/100% 100% no-repeat;',
    'box-sizing:border-box;padding:0;border:0;height:44px;min-width:52px;cursor:ew-resize;touch-action:pan-y;',
    '}',
    ...['-webkit-slider-runnable-track','-moz-range-track','-moz-range-progress'].map(track =>
      'input[data-guilloche-ready]::'+track+'{height:100%;border:none;background:transparent}'),
    ...['-webkit-slider-thumb','-moz-range-thumb'].map(thumb =>
      'input[data-guilloche-ready]::'+thumb+'{appearance:none;-webkit-appearance:none;width:26px;height:100%;margin:0;opacity:0;border:none}'),
    'input[data-guilloche-ready]:focus-visible{outline:2px solid currentColor;outline-offset:2px}',
    'input[data-guilloche-ready]:disabled{cursor:default;opacity:.52}',
    '}'
  ].join('\n');
  document.head.append(sheet);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !ctx.roundRect || !window.ResizeObserver) return;
  const ranges = new Map();
  const dark = matchMedia('(prefers-color-scheme:dark)');
  const contrast = matchMedia('(forced-colors:active)');
  const properties = ['paper','ink','thread','pin','idle'].map(name => '--g-'+name);
  const light = ['#f8f3e3','#191921','#1735b3','#fe4823','#5b6392'];
  const night = ['#071d41','#fff3d8','#ffbe55','#f25034','#8bcdde'];

  function draw(input) {
    const w = input.clientWidth, h = input.clientHeight;
    if (!w || !h || contrast.matches) return;
    const css = getComputedStyle(input);
    const palette = dark.matches ? night : light;
    const [base, ink, mark, pin, pale] = properties.map((key,i) =>
      css.getPropertyValue(key).trim() || palette[i]);
    const min = input.min.trim() && Number.isFinite(+input.min) ? +input.min : 0;
    const max = input.max.trim() && Number.isFinite(+input.max) ? +input.max : 100;
    const f = max > min ? Math.max(0, Math.min(1, (input.valueAsNumber-min)/(max-min))) : 0;
    const s = Math.max(2, Math.min(devicePixelRatio || 1, 3));
    const L=13, R=w-13, y=h/2, x=L+f*(R-L);
    if (R <= L) return;
    canvas.width = Math.round(w*s);
    canvas.height = Math.round(h*s);
    ctx.scale(s,s);
    if (css.direction === 'rtl') {ctx.translate(w,0); ctx.scale(-1,1)}
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = 1.06;
    const freq = 2*Math.PI*(R-L<146 ? 1.4 : 2.45)/(R-L);
    function weave(color) {
      ctx.strokeStyle = color;
      for (let j=-2; j<=2; ++j) {
        ctx.beginPath();
        for (let a=L; a<=R; ++a) ctx.lineTo(a, y+7.7*Math.sin(freq*(a-L)+j*.265)+j*1.25);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 175/255;
    weave(pale);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.beginPath(); ctx.rect(0,0,x,h); ctx.clip(); weave(mark);
    ctx.restore();
    function pill(width,height,radius,color) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.roundRect(x-width/2,y-height/2,width,height,radius); ctx.fill();
    }
    pill(12,28,6,base);
    pill(9,25,4.5,ink);
    pill(3.6,18,2,base);
    ctx.fillStyle = pin;
    ctx.beginPath(); ctx.arc(x,y,2.75,0,Math.PI*2); ctx.fill();
    input.style.setProperty('--g-image','url("'+canvas.toDataURL()+'")');
    input.setAttribute('data-guilloche-ready','');
  }

  // Programmatic .value changes, stepUp and form resets need no synthetic events.
  let frame = 0;
  function follow() {
    for (const [input, last] of ranges) {
      if (input.value !== last) {
        ranges.set(input, input.value);
        draw(input);
      }
    }
    frame = ranges.size ? requestAnimationFrame(follow) : 0;
  }
  const resize = new ResizeObserver(entries => {
    for (const {target} of entries) if (ranges.has(target)) draw(target);
  });
  function update(input) {
    if (input.isConnected && input.matches('input[type=range]:not([data-guilloche="off"])')) {
      if (!frame) frame = requestAnimationFrame(follow);
      if (!ranges.has(input)) resize.observe(input);
      ranges.set(input,input.value);
      draw(input);
    } else if (ranges.delete(input)) {
      resize.unobserve(input);
      input.removeAttribute('data-guilloche-ready');
      input.style.removeProperty('--g-image');
    }
  }
  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.matches('input')) update(node);
    node.querySelectorAll('input[type=range],input[data-guilloche-ready]').forEach(update);
  }
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') scan(record.target);
      else {
        record.removedNodes.forEach(scan);
        record.addedNodes.forEach(scan);
      }
    }
  });
  observer.observe(document.documentElement, {
    childList:true, subtree:true,
    attributeFilter:['type','min','max','step','dir','data-guilloche','class']
  });
  function refresh() { for (const input of ranges.keys()) draw(input) }
  dark.addEventListener('change',refresh);
  contrast.addEventListener('change',refresh);
  addEventListener('guilloche:refresh',refresh);
  scan(document.documentElement);
})();
