/* The October 1923 identification and these later published V1 images are
   deliberately distinguished. Every advance retains the August 1924 field. */
function historyV1Frames() {
  const image = (file, alt, style) =>
    `<img src="assets/${file}" alt="${alt}" style="${style || ''}">`;
  const caption = text => `<figcaption class="caption" style="margin-top:.35em">${text}</figcaption>`;
  const kicker = text => `<p class="tag">${text}</p>`;
  const say = text => `<p class="takeaway">${text}</p>`;
  const math = text => `<div data-tex="${text}"></div>`;
  const section = (left, right) => `<div style="display:grid;grid-template-columns:minmax(0,.77fr) minmax(0,1.35fr);gap:4vw;align-items:center;width:100%;height:100%">
      ${left}<div style="display:grid;align-content:center;gap:.6em;min-width:0">${right}</div></div>`;
  const witness = (hasCycle, showPeriod) => `<div style="display:grid;grid-template-rows:1fr 1fr;align-items:center;gap:1.2vh;height:83vh;min-width:0">
    <figure style="width:100%;text-align:left;align-self:end">
      <svg style="width:100%;height:26vh;display:block" aria-label="Mount Wilson photograph of the V1 field near minimum. A ring locates V1 between the original short marks." viewBox="0 0 675 432" preserveAspectRatio="xMinYMid meet" role="img">
        <image href="assets/distance-v1-field.jpg" width="675" height="432"/><circle cx="346" cy="52" r="25" fill="none" stroke="#a13f11" stroke-width="2.6"/>
      </svg>${caption('V1 in Andromeda · 4 August 1924')}
    </figure>
    <figure style="width:100%;align-self:start;visibility:${hasCycle?'visible':'hidden'}" aria-hidden="${!hasCycle}">
      <svg style="width:100%;height:33vh;display:block" viewBox="0 0 423 327" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Hubble’s folded light curve. The bracket extends one cycle on the day axis.${showPeriod?' The 1925 table gives 31.41 days.':''}">
        <image href="assets/distance-v1-curve.jpg" width="423" height="273"/>
        <path d="M75 275 v9 H403.5 v-9" stroke="#eee9dd" fill="none" stroke-width="2.6"/>
        <text x="239" y="312" text-anchor="middle" font-family="Fira,sans-serif" font-size="23" fill="#f2efe7">${showPeriod?'31.41 days · 1925 table':'one period'}</text>
      </svg>
      ${caption('V1 · repeated cycles overlaid')}
    </figure></div>`;
  const frame = (name, right, hasCycle = true, showPeriod = true) => ({name,html:section(witness(hasCycle, showPeriod),right)});
  const plateAndObserver = `<div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:1.15em;align-items:center">
    ${image('distance-person-hubble.jpg','Edwin Hubble seated at the Mount Wilson 100-inch Hooker telescope.','height:42vh;max-width:19vw;object-fit:contain')}
    <div>${kicker('EDWIN HUBBLE · MOUNT WILSON')}${say('A nova, or a clock?')}</div></div>`;
  const pair = `<table style="width:100%;font-size:1.05rem;border-collapse:collapse;text-align:left;font-variant-numeric:tabular-nums">
    <thead style="color:var(--muted);font-size:.84em"><tr><th></th><th>Days per cycle</th><th>Peak mag.</th></tr></thead>
    <tbody><tr style="border-top:1px solid var(--line)"><td style="padding:.7em .3em .7em 0">Cloud · HV 823</td><td>31.94</td><td>12.2</td></tr>
    <tr style="border-top:1px solid var(--line);color:var(--amber)"><td style="padding:.7em .3em .7em 0">Andromeda · V1</td><td>31.41</td><td>18.2</td></tr></tbody></table>`;
  const shape = (point) => `<svg viewBox="0 0 1556 1496" style="display:block;width:100%;height:53vh" role="img" aria-label="Shapley’s absolute visual magnitude versus log period. Long periods run to the left. ${point?'A ring marks the adopted curve at a period near 31 days.':''}">
    <image href="assets/distance-v1-absolute-curve.jpg" width="1556" height="1496"/>
    ${point?'<circle cx="487" cy="528" r="30" fill="none" stroke="#9e3f12" stroke-width="6"/>':''}
  </svg>`;
  const ensemble = (all) => `<svg style="display:block;width:100%;height:47vh" viewBox="0 0 1316 1064" role="img" aria-label="Hubble’s 1925 Table II lists periods and peak photographic magnitudes for twelve Andromeda Cepheids. ${all?'All twelve rows enter the comparison.':'His row for variable 1 is outlined.'}">
    <image href="assets/distance-v1-m31-table.jpg" width="1316" height="1064"/>
    ${all ? '<path d="M1218 407 h13 v629 h-13" fill="none" stroke="#97400e" stroke-width="5"/>' : '<rect x="92" y="620" width="1115" height="52" rx="5" fill="none" stroke="#97400e" stroke-width="4"/>'}
  </svg>`;
  const ruler = state => image(`distance-v1-ruler-${state}.svg`,
    state === 'hold' ? 'The complete historical Galactic diameter occupies 300,000 light-years on a linear ruler. An empty second row awaits Andromeda.' :
    'On the same scale, the Sun to Andromeda bar extends 930,000 light-years, over three times the 300,000-light-year historical Galactic diameter.',
    'display:block;width:100%;height:auto;max-height:42vh;object-fit:contain');
  const readingBox = content => `<div style="height:4.25rem;display:grid;align-content:start">${content}</div>`;
  const rulerBox = (state, answer) => `<div style="display:grid;grid-template-rows:3.5rem auto 4.25rem;align-items:center">
    ${math(String.raw`d=10\,\mathrm{pc}\times 10^{22.3/5}`+(answer?String.raw`\;\simeq 2.9\times 10^5\,\mathrm{pc}`:''))}${ruler(state)}
    <div style="visibility:${answer?'visible':'hidden'}">${say('Andromeda lies beyond our Galaxy.')}</div>
  </div>`;
  return [
    frame('Return to the star in Andromeda',plateAndObserver,
      false),
    frame('Read the same star through time',
      kicker('MOUNT WILSON PHOTOGRAPHIC SERIES')+say('How many days from one peak to the next?'),
      true,false),
    frame('Find a clock with the same period',pair+caption('Assume similar intrinsic luminosities at maximum light.')+say('Which star is farther?')),
    frame('A pair supplies a distance ratio',pair+
      math(String.raw`\frac{d_{\mathrm{V1}}}{d_{\mathrm{HV\,823}}}\;\simeq\;10^{(18.2-12.2)/5}\;\simeq\;16`)+
      kicker('EQUAL PEAK LUMINOSITIES ASSUMED')),
    frame('Put the luminosity scale at ten parsecs',kicker('SHAPLEY · 1918 CALIBRATION')+shape(false)+
      readingBox(caption('Longer periods ← &nbsp; · &nbsp; Absolute visual magnitude at midrange<br>Zero point from the motions of Galactic Cepheids'))),
    frame('Read the 31-day calibration on a photographic scale',kicker('SHAPLEY · 31-DAY CEPHEID')+shape(true)+
      readingBox(math(String.raw`M_{\mathrm{pg,mid}}\simeq\underbrace{-4.95}_{\mathrm{visual,mid}}+\underbrace{1.6}_{\mathrm{pg}-\mathrm{visual}}=-3.35`))),
    frame('Open the other eleven Andromeda records',kicker('HUBBLE · 1925')+ensemble(false)+
      readingBox(math(String.raw`\mathrm{V1:}\quad18.2-(-3.35)\simeq21.6\;\mathrm{mag}`))),
    frame('Compare the ensemble with the absolute curve',kicker('TWELVE ANDROMEDA CEPHEIDS')+ensemble(true)+
      readingBox(math(String.raw`m_{\mathrm{pg,peak}}-M_{\mathrm{pg,mid}}\;\simeq\;21.8\;\mathrm{mag}`))),
    frame('Correct the phase before measuring distance',kicker('PEAK → MIDRANGE')+
      math(String.raw`\underbrace{21.8}_{\text{ensemble gap}}+\underbrace{\sim 0.5}_{\text{half the mean range}}\;\simeq\;22.3\;\mathrm{mag}`)+
      say('Apparent minus absolute, using the same brightness convention.')),
    frame('Predict the end of the ruler',rulerBox('hold', false)),
    frame('Andromeda extends the distance scale',rulerBox('result', true))
  ];
}

function historyV1Credits() {
  return [
    {label:'Harlow Shapley · The absolute Cepheid calibration, 1918',
      url:'https://archive.org/details/astrophysicaljou48ameruoft/page/104/mode/2up',
      detail:'ApJ 48, 89–124, sixth paper. Cropped original Figure 1, p. 104, from the public-domain University of Toronto volume. A ring locates log period 1.50. Table XI, p. 114 gives −4.95 median absolute visual magnitude. Table VII, p. 107 gives the +1.6 colour index for HV 823.'},
    {label:'Edwin Hubble · Twelve Andromeda Cepheids, 1925',
      url:'https://adsabs.harvard.edu/pdf/1925Obs....48..139H',
      detail:'The Observatory 48, 139–142. Original Table II, p. 141, cropped from the public-domain journal via NASA ADS, with variable 1 outlined for the individual reading and all twelve entries bracketed for the ensemble. Page 142 gives the brighter-weighted comparison, half-range correction and rounded distance. The two linear bars use the published light-year estimates. Editable Matplotlib source is in assets/distance-v1-ruler.py.'},
    {label:'Edwin Hubble at Mount Wilson’s 100-inch telescope',
      url:'https://noirlab.edu/public/images/19950424_cd3_07-CC',
      detail:'International Gemini Observatory/NOIRLab/NSF/AURA. Hubble at 100-inch, CC BY 4.0. Archival photograph resized for projection. The lecture does not assign it to the night of a particular exposure.'}
  ];
}
