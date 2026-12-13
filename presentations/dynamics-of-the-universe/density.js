(() => {
  'use strict';
  const ns = 'http://www.w3.org/2000/svg';
  const colors = { matter: '#ffc77a', radiation: '#a7baff', vacuum: '#74d7c5' };
  const ink = '#eeeae0', dim = '#b2b0a9', rule = '#646660';
  const contents = [
    { name: 'Matter', color: colors.matter, exponent: -3, dash: null },
    { name: 'Radiation', color: colors.radiation, exponent: -4, dash: '6 3' },
    { name: 'Vacuum', color: colors.vacuum, exponent: 0, dash: '1 4' }
  ];
  const clamp = t => Math.min(1, Math.max(0, t));

  function element(parent, tag, attributes, value) {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attributes)) if (v != null) node.setAttribute(k, v);
    if (value != null) node.textContent = value;
    parent.append(node);
    return node;
  }
  function line(parent, points, color, width = 1.3, dash) {
    return element(parent, 'polyline', { points: points.map(p => p.join(',')).join(' '), fill: 'none', stroke: color, 'stroke-width': width, 'stroke-dasharray': dash, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  }
  function label(parent, x, y, value, size, color = ink, anchor = 'start') {
    const t = element(parent, 'text', { x, y, fill: color, 'font-size': size, 'text-anchor': anchor, 'font-family': 'system-ui,sans-serif' }, value);
    t.style.fontVariantNumeric = 'tabular-nums';
    return t;
  }
  function initialize(svg, description) {
    svg.replaceChildren();
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', description);
  }
  const ratios = value => Number.isInteger(value) ? String(value) : value.toFixed(2);
  const factor = value => ratios(value) + '×';
  const fraction = value => value >= 1 ? ratios(value) : '1/' + ratios(1 / value);

  // Parallel projection of a cube; the physical coordinate unit stays fixed as the region expands.
  const tracers = [[.12,.22,.28],[.31,.31,.82],[.73,.72,.85],[.85,.24,.33],[.23,.77,.75],[.58,.40,.64],[.62,.8,.26]];
  const edges = [[0,1],[0,2],[1,3],[2,3],[0,4],[1,5],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
  function drawRegion(svg, w, h, a, showReference) {
    initialize(svg, `Fixed comoving cube. Physical edge and photon wavelength ${factor(a)}, physical volume ${factor(a ** 3)} their initial values. Seven conserved matter tracers.`);
    const narrow = w < 560;
    const font = Math.max(12, Math.min(22, w / 40, h / 17));
    const header = narrow ? font * 2.7 : 0;
    const origin = [narrow ? w / 2 : w * .61, header + (h - header) * .50];
    const base = Math.min((narrow ? w * .86 : w * .65) / 2.72, (h - header) * .85 / 2.58);
    function project(point, scale) {
      const [x, y, z] = point.map(n => n - .5);
      return [origin[0] + base * scale * (x + .36 * z), origin[1] + base * scale * (-y - .29 * z)];
    }
    function wire(scale, reference) {
      const vertices = Array.from({ length: 8 }, (_, i) => project([i & 1, (i >> 1) & 1, (i >> 2) & 1], scale));
      for (const [i,j] of edges) {
        const back = i === 4 || j === 4 || (i === 0 && j === 4);
        line(svg, [vertices[i],vertices[j]], reference ? '#54564f' : back ? '#71746d' : '#bcbdb2', reference ? 1 : 1.35, reference ? '3 5' : back ? '2 4' : null);
      }
    }
    if (showReference && a > 1.02) wire(1, true);
    wire(a, false);
    for (const point of tracers) {
      const [cx,cy] = project(point, a);
      element(svg, 'circle', { cx, cy, r: Math.max(2.7, Math.min(5, base * .035)), fill: colors.matter });
    }
    const wave = [];
    for (let i = 0; i <= 140; i++) {
      const u = i / 140;
      const [x,y] = project([.07 + .86*u, .61, .34], a);
      // Amplitude is a drawing convention. Expansion changes the separation between crests.
      wave.push([x, y - Math.sin(6 * Math.PI * u) * base * .048]);
    }
    line(svg, wave, colors.radiation, 2.5);
    const rows = [['Edge',factor(a),ink], ['Volume',factor(a ** 3),ink], ['Wavelength',factor(a),colors.radiation]];
    rows.forEach(([name,value,color],i) => {
      const x = narrow ? w * (.05 + i * .32) : w * .07;
      const y = narrow ? font : h * .33 + i * font * 3.0;
      label(svg,x,y,name,font * .83,color === ink ? dim : color);
      label(svg,x,y+font*1.38,value,font*1.36,color);
    });
  }

  // A single logarithmic ordinate makes factors of two the same vertical distance.
  function drawComparison(svg, w, h, progress, energy) {
    const p = clamp(progress), a = 1 + p;
    initialize(svg, energy ? 'Energy in the same comoving region, relative to each initial energy. At double scale, matter is unchanged, radiation halves and vacuum energy increases eightfold.' : 'Density relative to each initial density. At double scale, matter is one eighth, radiation one sixteenth, and vacuum stays constant.');
    const f = Math.min(20, Math.max(11, Math.min(w/40, h/17)));
    const left = Math.max(42, w * .10), right = w - Math.max(f * 6.5, w * .15);
    const top = f * 2.8, bottom = h - f * 3.2;
    const min = energy ? -1 : -4, max = energy ? 3 : 0;
    const X = scale => left + (right-left) * (scale-1);
    const Y = quantity => bottom - (Math.log2(quantity)-min) / (max-min) * (bottom-top);
    label(svg,left,f*1.35,energy ? 'Patch energy / initial patch energy' : 'Density / initial density',f);
    for (let exponent = min; exponent <= max; exponent++) {
      const value = 2 ** exponent, y = Y(value);
      line(svg,[[left,y],[right,y]],exponent===0 ? rule : '#373932',1,exponent===0 ? null : '2 6');
      label(svg,left-f*.5,y+f*.32,fraction(value),f*.79,dim,'end');
    }
    for (const tick of [1,1.5,2]) {
      const x = X(tick);
      line(svg,[[x,bottom],[x,bottom+4]],rule,1);
      label(svg,x,bottom+f*1.35,String(tick),f*.79,dim,'middle');
    }
    label(svg,(left+right)/2,h-f*.25,'Scale factor relative to start',f*.9,dim,'middle');
    for (const component of contents) {
      const exponent = component.exponent + (energy ? 3 : 0);
      const points = Array.from({length:73},(_, i) => { const s = 1+p*i/72; return [X(s),Y(s ** exponent)]; });
      line(svg,points,component.color,Math.max(2,f*.16),component.dash);
      const value = a ** exponent;
      element(svg,'circle',{cx:X(a),cy:Y(value),r:Math.max(2.5,f*.19),fill:component.color});
      if (p > .82) {
        const endLabel = label(svg,right+f*.55,Y(2 ** exponent)+f*.31,component.name,f*.9,component.color);
        endLabel.setAttribute('opacity',clamp((p-.82)/.18));
      }
    }
  }

  window.densityScenes = [
    {
      key: 'comoving-cell', title: 'Keep the same piece of the universe',
      tex: String.raw`L=a\ell,\qquad V=(a\ell)^3`,
      draw: (svg,w,h) => drawRegion(svg,w,h,1,false)
    },
    {
      key: 'double-the-cell', title: 'A photon pays twice',
      tex: String.raw`\lambda\propto a,\qquad E_{\gamma}=\frac{hc}{\lambda}`, 
      draw: (svg,w,h,p) => drawRegion(svg,w,h,1+clamp(p),true)
    },
    {
      key: 'density-scaling', title: 'Read three dilution laws from one doubling',
      tex: String.raw`p=w\rho,\qquad \frac{\rho}{\rho_{\rm i}}=\left(\frac{a}{a_{\rm i}}\right)^{-3(1+w)}`,
      draw: (svg,w,h,p) => drawComparison(svg,w,h,p,false)
    },
    {
      key: 'energy-in-the-cell', title: 'Negative pressure and the energy of the patch',
      tex: String.raw`E=\rho V,\qquad \mathrm d(\rho V)=-p\,\mathrm dV`,
      draw: (svg,w,h,p) => drawComparison(svg,w,h,p,true)
    }
  ];
})();
