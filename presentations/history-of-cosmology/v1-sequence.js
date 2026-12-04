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
  const frame = (name, right, notes, hasCycle = true, showPeriod = true) => ({name,html:section(witness(hasCycle, showPeriod),right),notes});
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
      'Find V1 in the circled part of the negative. The short original marks bracket the star. Hubble first marked its October 1923 appearance as a possible nova. Here the same object is near minimum on a follow-up exposure with the Mount Wilson 100-inch on 4 August 1924, reproduced in his 1929 paper. The telescope portrait illustrates the observer and instrument. One exposure leaves the alternatives open. Ask what the star must do again to distinguish a regular pulse from a nova eruption. Wait for someone to ask for observations on other nights.',false),
    frame('Read the same star through time',
      kicker('MOUNT WILSON PHOTOGRAPHIC SERIES')+say('How many days from one peak to the next?'),
      'The plate stays fixed. The new panel below it is the same star measured on many plates. The vertical coordinate is photographic magnitude, with brighter light higher. Observations are folded onto the fitted cycle. Locate the sustained fade, the rapid return to maximum and the spacing of the peaks. Some data near the cycle boundary are repeated for display. Hubble gave 31.41 days in 1925. The repeatable shape, period and amplitude support a Cepheid identification. The one-cycle scale runs from day zero to about day 31 on this later printed curve. The precise 31.41-day value on the next advance comes from the 1925 table. Carry that clock back to Leavitt’s Cloud sample.',true,false),
    frame('Find a clock with the same period',pair+caption('Assume similar intrinsic luminosities at maximum light.')+say('Which star is farther?'),
      'The first row comes from Leavitt’s 1912 Table I, the second from Hubble’s 1925 Table II. Both numbers in the last column are photographic magnitudes at peak. Larger numbers mean fainter stars. If the periods imply similar peak luminosities, which peak should appear fainter at greater distance? Think about dust and the two photographic calibrations before interpreting the difference.'),
    frame('A pair supplies a distance ratio',pair+
      math(String.raw`\frac{d_{\mathrm{V1}}}{d_{\mathrm{HV\,823}}}\;\simeq\;10^{(18.2-12.2)/5}\;\simeq\;16`)+
      kicker('EQUAL PEAK LUMINOSITIES ASSUMED'),
      'At equal intrinsic peak luminosity, comparable magnitude scales and negligible differential absorption, six magnitudes would put one star about sixteen times farther away. The two historical photographic scales were provisional, so this is a conditional illustration. Scale both distances by the same factor and the ratio stays the same. Ask what information would give an answer in parsecs. We need a period–luminosity relation whose zero point refers to a known distance. Hubble’s 1925 analysis instead compares an ensemble against that calibrated absolute relation.'),
    frame('Put the luminosity scale at ten parsecs',kicker('SHAPLEY · 1918 CALIBRATION')+shape(false)+
      readingBox(caption('Longer periods ← &nbsp; · &nbsp; Absolute visual magnitude at midrange<br>Zero point from the motions of Galactic Cepheids')),
      'This is Shapley’s published Figure 1 from the sixth paper, not Leavitt’s apparent-magnitude graph. His median is the midpoint between the two extremes of a light curve. His zero point used statistical distances from the proper motions of Galactic Cepheids relative to the solar motion. Prior work included independent estimates by Hertzsprung and Russell. He connected stars in several clusters and the Cloud to that absolute scale. The various marks represent distinct systems or averaged groups. Ask the audience to locate log period about 1.5 for a 31-day star. Notice that the long periods run toward the LEFT. The vertical axis is the visual magnitude this star would have at ten parsecs.'),
    frame('Read the 31-day calibration on a photographic scale',kicker('SHAPLEY · 31-DAY CEPHEID')+shape(true)+
      readingBox(math(String.raw`M_{\mathrm{pg,mid}}\simeq\underbrace{-4.95}_{\mathrm{visual,mid}}+\underbrace{1.6}_{\mathrm{pg}-\mathrm{visual}}=-3.35`)),
      'Point to the circled log period 1.50. Table XI gives −4.95 at the midpoint of the visual range. Hubble’s plates record photographic magnitudes. Shapley’s Table VII gives +1.6 mag as the photographic minus visual colour index of HV 823 at log period 1.504. Use it as an approximate period-matched conversion for V1. After adding it we have the expected photographic midpoint at ten parsecs. V1’s measured 18.2 is a photographic peak. Its phase and the rest of the Andromeda sample still matter.'),
    frame('Open the other eleven Andromeda records',kicker('HUBBLE · 1925')+ensemble(false)+
      readingBox(math(String.raw`\mathrm{V1:}\quad18.2-(-3.35)\simeq21.6\;\mathrm{mag}`)),
      'Now change the sample. Locate V1’s original row: 31.41 days, log period 1.50, apparent photographic maximum 18.2. Read one of the eleven other stars and find its period and magnitude. Each period picks its own luminosity on the calibrated curve. Hubble transformed Shapley’s visual relation to photographic magnitudes with its period-dependent colour correction. For V1, the illustrative first comparison is 18.2 minus (−3.35), about 21.6 mag, with apparent light at peak versus calibrated light at midrange. Hubble compared the ensemble’s curve, giving greater weight to brighter stars. Do not substitute this individual difference for the ensemble result.'),
    frame('Compare the ensemble with the absolute curve',kicker('TWELVE ANDROMEDA CEPHEIDS')+ensemble(true)+
      readingBox(math(String.raw`m_{\mathrm{pg,peak}}-M_{\mathrm{pg,mid}}\;\simeq\;21.8\;\mathrm{mag}`)),
      'Page 142 reports this intermediate ensemble offset, with its sign reversed because Hubble wrote absolute minus apparent. The comparison gives brighter stars greater weight because they were better measured. This is a historical published fit. The paper does not supply the exact weights. A peak on the plate is brighter than the midpoint on Shapley’s curve. Point back to the curve for V1 and ask: if we move down from peak toward midrange, does the apparent magnitude grow or shrink?'),
    frame('Correct the phase before measuring distance',kicker('PEAK → MIDRANGE')+
      math(String.raw`\underbrace{21.8}_{\text{ensemble gap}}+\underbrace{\sim 0.5}_{\text{half the mean range}}\;\simeq\;22.3\;\mathrm{mag}`)+
      say('Apparent minus absolute, using the same brightness convention.'),
      'On V1’s curve, the magnitude is larger at midrange than it is at peak. The individual V1 range is roughly 1.2 mag in the later curve. Hubble used half the average range of the spiral Cepheids, shifting the Andromeda ensemble offset from about 21.8 to about 22.3. His midrange value means the midpoint in magnitude between peak and minimum, not a time-weighted mean. Assumptions include membership, similar Cepheid luminosities at a given period and little absorption. Which Galactic span must this distance exceed?'),
    frame('Predict the end of the ruler',rulerBox('hold', false),
      'Keep V1 visible. Our observer sits somewhere inside the Milky Way, so its entire diameter is a generous upper bound on the distance to anything inside it. Shapley’s then-large estimate was about 300,000 light-years across. A parsec is about 3.26 light-years. Estimate ten to the power 4.46, multiply by 10, then convert the unit. Ask where the second bar will end before advancing.'),
    frame('Andromeda extends the distance scale',rulerBox('result', true),
      'Hubble reported about 285,000 parsecs, or 930,000 light-years. The rounded 22.3 modulus gives about 288,000 parsecs. The lower bar uses his published 930,000-light-year value on exactly the same linear scale as the upper bar. Its length is 3.10 times the entire generously sized Milky Way. Modern determinations put Andromeda near 0.77 Mpc. Keep the host galaxy of this star: astronomers had already recorded its spectrum. Does being far away force that spectrum to be redshifted? One object gives a pair of measurements. A population lets us ask whether they are related.')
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
