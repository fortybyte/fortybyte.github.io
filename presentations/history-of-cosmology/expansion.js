'use strict';

{
  const warm = '#eeb873';
  const cool = '#8fcad4';
  const ink = '#f2efe7';
  const muted = '#b7b6b0';
  const rule = '#555750';

  // NGC number and measured radial velocity (km/s), Slipher 1917, Table I.
  const slipher = [
    [221,-300],[224,-300],[598,-260],[1023,300],[1068,1100],
    [2683,400],[3031,-30],[3115,600],[3379,780],[3521,730],
    [3623,800],[3627,650],[4258,500],[4526,580],[4565,1100],
    [4594,1100],[4649,1090],[4736,290],[4826,150],[5005,900],
    [5055,450],[5194,270],[5236,500],[5866,650],[7331,500]
  ];

  // Identifier, distance (Mpc on the 1929 scale), uncorrected velocity (km/s).
  // The first seven distances use stellar evidence or association. The next
  // thirteen depend on brightest stars. The last four share a cluster distance.
  const hubble = [
    ['SMC',.032,170],['LMC',.034,290],[6822,.214,-130],[598,.263,-70],
    [221,.275,-185],[224,.275,-220],[5457,.45,200],[4736,.5,290],
    [5194,.5,270],[4449,.63,200],[4214,.8,300],[3031,.9,-30],
    [3627,.9,650],[4826,.9,150],[5236,.9,500],[1068,1.0,920],
    [5055,1.1,450],[7331,1.1,500],[4258,1.4,500],[4151,1.7,960],
    [4382,2,500],[4472,2,850],[4486,2,800],[4649,2,1090]
  ];

  function svg(label, contents, height=390) {
    return '<svg class="chart" role="img" aria-label="'+label+'" viewBox="0 0 640 '+height+'">'+contents+'</svg>';
  }
  function label(x,y,words,{size=24,color=ink,anchor='start'}={}) {
    return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-family="Fira, sans-serif" font-size="'+size+'" fill="'+color+'">'+words+'</text>';
  }
  function line(x1,y1,x2,y2,color=rule,width=1.5,extra='') {
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+width+'" '+extra+'/>';
  }
  function dot(x,y,color,r=6,description='') {
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'">'+(description?'<title>'+description+'</title>':'')+'</circle>';
  }
  const tex = source => '<div data-tex="'+source+'"></div>';
  const tag = text => '<p class="tag">'+text+'</p>';
  const caption = text => '<p class="caption">'+text+'</p>';
  const takeaway = text => '<p class="takeaway">'+text+'</p>';
  function layout(visual, aside) {
    return '<div class="layout"><div class="visual">'+visual+'</div><div class="aside">'+aside+'</div></div>';
  }
  function original(file, alt, width) {
    return '<img src="assets/expansion-'+file+'" alt="'+alt+'" style="width:'+width+';height:auto">';
  }

  function velocityStrip() {
    const toX = v=>52+(v+350)*.37;
    // Catalogue order has no metric meaning. Lay near-identical velocities
    // on adjacent rows so that each of the 25 recorded values remains visible.
    const sorted = [...slipher].sort((a,b)=>a[1]-b[1]);
    const end = [];
    let marks = '';
    let andromedaY;
    for (const [ngc,v] of sorted) {
      const x=toX(v);
      let row=end.findIndex(last=>x-last>17);
      if(row<0) row=end.length;
      end[row]=x;
      const y=172-row*19;
      if(ngc===224) andromedaY=y;
      marks+=dot(x,y,ngc===224?warm:(v<0?cool:ink),7,'NGC '+ngc+' · '+v+' km/s');
    }
    const axis = [-300,0,500,1000].map(v=>line(toX(v),185,toX(v),192)+label(toX(v),220,String(v).replace('-','−'),{anchor:'middle',size:23})).join('');
    return svg('Slipher’s 25 spiral velocities. Four lie to the left of zero and 21 to the right.',
      label(40,49,'25 spiral spectra',{size:30})+
      line(38,185,611,185)+line(toX(0),72,toX(0),185,rule,1,'stroke-dasharray="5 5"')+
      axis+marks+line(toX(-300),andromedaY-9,90,92,warm)+label(92,89,'M31',{color:warm})+
      label(337,271,'Spectral shift as radial velocity (km/s)',{anchor:'middle',size:24}),305);
  }

  function distancePlot(all) {
    const toX = d=>87+245*d;
    const toY = v=>284-v*.19;
    const yTicks = [0,500,1000].map(v=>
      line(85,toY(v),605,toY(v),v===0?'#aaa99d':rule,1.1)+
      label(70,toY(v)+7,v,{anchor:'end',size:23,color:muted})).join('');
    const xTicks=[0,1,2].map(d=>line(toX(d),338,toX(d),345)+label(toX(d),369,d,{anchor:'middle',size:23,color:muted})).join('');
    const marks = hubble.filter(([id])=>id!==224).map(([id,d,v])=>
      dot(toX(d),toY(v),cool,5.8,id+' · '+d+' Mpc · '+v+' km/s')).join('');
    const m31 = dot(toX(.275),toY(-220),warm,7.8,'M31 · 0.275 Mpc · −220 km/s');
    return svg(all?'The 24 galaxies of Hubble Table 1, measured velocities versus historical distances. Four Virgo galaxies at 2 Mpc have positive shifts.':'M31 is plotted below zero at 0.275 Mpc on Hubble’s 1929 distance scale.',
      label(85,39,'Measured radial velocity (km/s)',{size:25})+yTicks+
      line(86,58,86,338)+line(86,338,606,338)+xTicks+m31+'<g'+(all?' data-reveal':'')+'>'+(all?marks:'')+'</g>'+
      line(toX(.275)+10,toY(-220),toX(.275)+42,toY(-220),warm)+label(toX(.275)+48,toY(-220)+7,'M31',{color:warm,size:22})+
      label(350,412,'Estimated distance (million parsecs)',{anchor:'middle',size:24}),430);
  }

  // Isometric projections of a comoving cube. At half-scale every edge,
  // including the depth vector, halves; its physical volume falls by eight.
  function cube(cx,cy,side,count,color) {
    const depth=side*.34;
    const x=cx-(side+depth)/2, y=cy-(side-depth)/2;
    const outline = [
      [x,y],[x+side,y],[x+side,y+side],[x,y+side],[x,y],[x+depth,y-depth],
      [x+side+depth,y-depth],[x+side+depth,y+side-depth],[x+side,y+side]
    ].map(pair=>pair.join(',')).join(' ');
    let result='<polyline points="'+outline+'" stroke="'+color+'" fill="none" stroke-width="2.4"/>'+
               line(x+side,y,x+side+depth,y-depth,color,2.4);
    const positions = count===1?[[.5,.5,.5]]:[
      [.25,.25,.22],[.75,.25,.22],[.25,.75,.22],[.75,.75,.22],
      [.25,.25,.78],[.75,.25,.78],[.25,.75,.78],[.75,.75,.78]
    ];
    positions.forEach(([u,v,w])=>{ result+=dot(x+u*side+w*depth,y+v*side-w*depth,color,4.1); });
    return result;
  }
  function densityBoxes(earlier) {
    const nowX=469, thenX=209;
    return svg(earlier?'At half the present linear scale a region had one eighth of its current volume. It retained all eight mass units in the conserved-matter model and contained one unit in steady state.':'Two models share the same size, expansion rate and density today. Each pictured volume contains eight units of matter.',
      label(thenX,40,'Half-size',{anchor:'middle',color:earlier?ink:muted})+
      label(nowX,40,'Today',{anchor:'middle'})+
      line(318,57,318,364,rule,1,'stroke-dasharray="4 7"')+
      label(43,91,'Matter conserved',{size:22,color:cool})+
      label(43,246,'Steady state',{size:22,color:warm})+
      cube(nowX,146,75,8,cool)+cube(nowX,299,75,8,warm)+
      (earlier?'<g data-reveal>'+cube(thenX,146,37.5,8,cool)+cube(thenX,299,37.5,1,warm)+
       label(thenX,202,'8 units',{anchor:'middle',color:cool,size:21})+
       label(thenX,355,'1 unit',{anchor:'middle',color:warm,size:21})+'</g>':
       label(thenX,156,'?',{size:36,anchor:'middle',color:muted})+label(thenX,308,'?',{size:36,anchor:'middle',color:muted}))+
      label(318,388,'Each dot represents the same amount of matter.',{anchor:'middle',size:23,color:muted}),411);
  }

  registerEpisode({
    name:'From a spectral shift to a history',
    frames:[
      {
        name:'The same spiral, measured eleven years earlier',
        html:layout(original('slipher-table.png','Four 1912 observations of Andromeda from the Lowell Observatory Bulletin, ending with a mean velocity of minus 300 kilometres per second.','100%'),
          tag('ANDROMEDA · LOWELL OBSERVATORY')+takeaway('Four exposures of the spiral’s spectrum.')+
          caption('September–December 1912 · velocities in km/s')),
        notes:'Stay with the very same spiral. Our narrative returns to 1912, before Hubble could place it beyond the Milky Way. Look for the repeated sign in Slipher’s original table. He compared the pattern of dark absorption lines with a reference spectrum of sunlight reflected from Saturn. The displacement toward shorter wavelengths implied approach. Its small fractional shift, about −0.001, corresponds to roughly −300 km/s. The plates could measure this without any adopted distance. A single approach permits many motions of the surrounding population. Ask which sign the next spiral must have. Wait for someone to say that we have no such rule.'
      },
      {
        name:'Twenty-five spirals have velocities but no distance axis',
        html:layout(velocityStrip(),tag('SLIPHER · 1917')+takeaway('Which measurement is missing?')+
          caption('Blueshifts lie left of zero. Redshifts lie to the right.')),
        notes:'Find Andromeda in gold. Count which side dominates. Twenty-one of Slipher’s 25 objects had positive radial velocities. His selection clustered on the sky. He considered whether our own stellar system’s motion could contribute a directional drift. Compare opposite directions to isolate such a dipole. If there is also a systematic recession that grows outward, the missing column is distance measured independently of spectral shift. Wirtz examined apparent diameters and Lundmark estimated relative distances in 1924, both in the context of de Sitter cosmology. Early correlations were uncertain. Leave the missing distance column open.'
      },
      {
        name:'Lemaître turns the missing distance into a prediction',
        html:layout(velocityStrip(),tag('LEMAÎTRE · 1927')+tex(String.raw`cz\simeq H_0 D`)+
          caption('Nearby galaxies · twice the distance, twice the expected redshift.')),
        notes:'Keep the 1917 strip in view as a reminder of the missing coordinate. These dots are not Lemaître’s sample. Friedmann in 1922 had derived possible time-varying cosmic radii from Einstein’s equations. Lemaître, working independently, connected expansion to observables in 1927. Light stretches in transit between galaxies following the expansion. A ≈1 percent growth during flight produces ≈1 percent redshift. For nearby sources a longer trip means more stretching, so cz is approximately proportional to present distance D. H₀ is the present fractional growth rate, c the speed of light and z the fractional wavelength shift. Lemaître joined Hubble’s brightness estimates to Strömberg’s velocity compilation, drawing substantially on Slipher, for 42 nebulae. He found about 625 km/s/Mpc with weighting, 575 without. He emphasized that the scatter allowed a scale estimate when proportionality was assumed. Predict the pattern for a new sample with independent distances. Look for an average trend despite individual orbital motions.'
      },
      {
        name:'Construct one row of Hubble’s 1929 comparison',
        html:layout(distancePlot(false),tag('HUBBLE’S TABLE 1 · 1929')+takeaway('Andromeda again.')+
          caption('Starlight gives 0.275 Mpc. The spectrum still gives approach: Slipher −300, Humason −220 km/s.')),
        notes:'Change to the 24 objects in Hubble’s 1929 Table 1. M31 has a new distance estimate on the scale then used and a new spectrum by Milton Humason. Both his −220 and Slipher’s earlier −300 imply approach. The horizontal coordinate is inferred from stellar brightness or a cluster association, independently of the velocity. The vertical is the measured spectral shift expressed in km/s. Cover the rest of the paper. Would we expect distant galaxies to collect below zero too? Could they scatter about a rising line while Andromeda stays blue? Give the room the empty axes.'
      },
      {
        name:'Expose the other twenty-three rows',
        html:layout(distancePlot(true),tag('HUBBLE’S TABLE 1 · 1929')+
          caption('24 individual objects. Four at the far right share one Virgo Cluster distance.')),
        notes:'Same axes, same Andromeda point. Read the signs near the origin, then the four at two million parsecs. Individual velocities vary substantially. Compare the centre of the far group with the local objects. All four distant points share a cluster and the same assigned distance. They do not provide four independent distance calibrations. Shapley supplied the Magellanic Cloud distances. Some distances used bright stars, others cluster membership. Several early velocities came from Slipher, and Humason supplied four recent determinations. Ask what happens if our own motion is taken out before fitting the trend. Keep your finger on the broad upward pattern.'
      },
      {
        name:'Hubble’s published figure corrects for solar motion',
        html:layout(original('hubble-fig1.png','Hubble’s Figure 1 from 1929 shows scatter about upward-sloping fits using individual objects and grouped objects, after solar-motion correction.','100%'),
          tag('HUBBLE · FIGURE 1')+caption('Filled marks show individual galaxies. Open circles show groups. Both include a solar-motion correction.')+
          tex(String.raw`cz\simeq H_0 D`)),
        notes:'The horizontal quantity is still distance. The vertical values changed because Hubble fitted a directional term for the Sun’s motion. His individual-object fit gave 465 ± 50 km/s/Mpc. Nine groups gave 513 ± 60. The cross summarizes a separate set of 22 without individual distances. Both treatments gave an upward trend. He described a possible de Sitter effect and treated its interpretation cautiously. Humason then obtained spectra at greater distances. Better distance calibrations later greatly reduced the numerical slope. The reusable result is a local relationship and, in an expanding model, a present rate. Could two universes agree on that rate today yet have different densities long ago?'
      },
      {
        name:'Look back along one expanding volume',
        html:layout(densityBoxes(false),tag('TWO MODELS · SAME EXPANSION RATE TODAY')+
          takeaway('Follow a region back until every edge was half as long.')+
          caption('Its earlier volume was one eighth as large.')),
        notes:'Both pictures represent a chosen region bounded by the same comoving markers in each model. Dots measure mass, not galaxies. Match today’s density, size and expansion rate in both. A past size specifies a stage of expansion and need not occur at the same lookback time in each model. By 1948 Bondi and Gold had proposed an expanding steady-state universe, with a separate field-theory treatment from Hoyle. Expansion makes room for newly created matter so average density stays the same at every epoch. Alternatively matter can be conserved in the expanding volume. At half the length in each direction, how many of today’s eight units of mass were present in each picture? Do not advance before the audience chooses two counts.'
      },
      {
        name:'Eight units or one at half-size',
        html:layout(densityBoxes(true),tag('PAST MEAN DENSITY')+
          takeaway('Eight times today’s density if matter was conserved.')+
          caption('Continuous creation keeps the steady-state density constant.')),
        notes:'The upper box holds eight units in one eighth of the volume, the lower one holds one. A local velocity–distance slope cannot tell you which density history occurred. The two histories have distinct physical mechanisms. Conserved matter alone also does not establish thermal equilibrium. Now consider a further possibility. If the earlier cosmos was filled with hot radiation in equilibrium with matter, the released photons could still be travelling. While the universe grew their wavelengths would lengthen. Predict the temperature and sky coverage that a receiver would infer from such a relic, and what else a warm receiver might hear. Alpher and Herman in 1948 estimated a present temperature of order 5 K in developing the early nucleosynthesis programme with Gamow. Classical steady state offered no primordial hot phase to supply that radiation. Carry the prediction to the horn.'
      },
      {
        name:'Make the hot past risk a prediction',
        html:layout(densityBoxes(true),tag('IF THE DENSE PHASE WAS HOT')+
          tex(String.raw`\frac{\lambda_{\rm now}}{\lambda_{\rm then}}=\frac{a_{\rm now}}{a_{\rm then}}`)+
          caption('Light from the hot material would reach us today from every direction, stretched to longer wavelengths.')),
        notes:'Keep the small upper box in sight. The dense past by itself did not guarantee a thermal radiation field. Suppose instead that matter and light once exchanged energy fast enough to reach equilibrium throughout space. Follow a photon after it travels freely. By the time the scale of the box doubles, its wavelength doubles and a thermal spectrum cools by a factor of two. A much larger expansion could bring the radiation down to microwave frequencies. Alpher and Herman estimated a few kelvins in 1948. Classical steady state had no such hot epoch. If an observer pointed a receiver away from the Milky Way, what excess power should remain, and would it go away in another direction? Carry that wager to the horn.'
      }
    ],
    credits:[
      {label:'V. M. Slipher · Andromeda spectrograms (1912, published 1913)',url:'https://www.roe.ac.uk/~jap/slipher/slipher_1913.pdf',detail:'Lowell Observatory Bulletin 58, p. 56. Crop of the original four exposure results and mean, grayscale. Public-domain US publication. Lowell 24-inch refractor and prism spectrograph. The published units use the period shorthand for km/s.'},
      {label:'V. M. Slipher · Nebulae (1917)',url:'https://www.roe.ac.uk/~jap/slipher/slipher_1917.pdf',detail:'Proceedings of the American Philosophical Society 56, pp. 403–409. Table I velocities replotted as an editable dot strip. Stacking separates close values. Slipher discusses uneven sky coverage and the possible observer drift on pp. 408–409.'},
      {label:'A. Friedmann · On the curvature of space (1922)',url:'https://lorentz.leidenuniv.nl/history/Friedmann_archive/',detail:'Leiden archive of Friedmann’s original manuscript and correspondence about dynamical world models.'},
      {label:'C. Wirtz · De Sitter cosmology and radial motions (1924)',url:'https://doi.org/10.1002/asna.19242220203',detail:'An early examination of spiral nebula velocities and apparent angular dimensions.'},
      {label:'K. Lundmark · The determination of the curvature of space-time in de Sitter’s world (1924)',url:'https://doi.org/10.1093/mnras/84.9.747',detail:'Early comparison of nebular velocities and estimated relative distances, including a diagram.'},
      {label:'G. Strömberg · Analysis of radial velocities (1925)',url:'https://adsabs.harvard.edu/pdf/1925apj....61..353s',detail:'Velocity compilation used by Lemaître.'},
      {label:'G. Lemaître · A homogeneous universe of constant mass and increasing radius (1927)',url:'https://physics.umd.edu/grt/taj/675e/Lemaitre1927.pdf',detail:'Complete translation of the 1927 paper, equations 22–24 and footnote 8. Expansion, the nearby relation, the 42-object combination and its scatter. The slide uses modern symbols.'},
      {label:'E. Hubble · A relation between distance and radial velocity among extra-galactic nebulae (1929)',url:'https://doi.org/10.1073/pnas.15.3.168',detail:'PNAS 15, pp. 168–173. All 24 measured velocities and historical distances in Table 1 transcribed to editable plotting data. Figure 1 is the separate published solar-motion-corrected comparison. US public domain.'},
      {label:'Figure 1 · source image used here',url:'https://www.astro.rug.nl/~weygaert/tim1publication/cosmo2007/literature/hubble.1929.pdf',detail:'600 × 366 pixel reproduction embedded in this astronomy archive copy of Hubble (1929). Extracted without cropping, in black on white.'},
      {label:'H. Bondi & T. Gold · The steady-state theory of the expanding universe (1948)',url:'https://doi.org/10.1093/mnras/108.3.252',detail:'Sections 2.5–2.6 discuss density and creation. The two comoving cubes are an original explanatory drawing. Equal dots denote equal mass, with eight arbitrary units today.'},
      {label:'F. Hoyle · A new model for the expanding universe (1948)',url:'https://doi.org/10.1093/mnras/108.5.372',detail:'Separate field-equation formulation of an expanding universe with continuous creation.'},
      {label:'R. A. Alpher & R. Herman · Evolution of the universe (1948)',url:'https://doi.org/10.1038/162774b0',detail:'Estimate of a present radiation temperature of order 5 K from an early hot phase.'}
    ]
  });
}
