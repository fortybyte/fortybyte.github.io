'use strict';

{
  const warm = '#eeb873';
  const cool = '#8fcad4';
  const ink = '#f2efe7';
  const muted = '#b7b6b0';
  const rule = '#555750';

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

  // Overlays sit on the source sheet in its own percentage coordinates.
  // The source pixels and registration stay fixed through each reveal.
  function sheet(file, alt, overlay='') {
    return '<div style="position:relative;width:100%;line-height:0">'+
      original(file,alt,'100%')+overlay+'</div>';
  }
  function markedRow(left,top,width,height) {
    return '<span aria-hidden="true" style="position:absolute;left:'+left+'%;top:'+top+
      '%;width:'+width+'%;height:'+height+'%;background:rgba(239,180,77,.29);border-left:3px solid #a86d08"></span>';
  }
  function slipherCatalogue() {
    return sheet('slipher-1917.png','Slipher’s printed Table I. NGC 224 is highlighted, second entry on the left. Four velocities are negative and twenty-one positive.',
      markedRow(2.5,36,48,5));
  }
  function hubbleFigure(covered) {
    const cover=covered?
      '<span aria-hidden="true" style="position:absolute;left:37%;right:2.45%;top:2.6%;bottom:10%;background:#e2e1db;border-left:2px solid #74746e;display:grid;place-items:center;color:#565652;line-height:1.2;font-size:.8rem">Distant objects covered</span>':'';
    return sheet('hubble-fig1.png',covered?
      'Hubble’s original Figure 1 with the more distant objects covered. Some nearby galaxies have approaching velocities.':
      'Hubble’s Figure 1. The distant galaxies scatter about two upward-sloping fits after correcting for solar motion.',cover);
  }
  function portrait(file,person,affiliation) {
    return '<div style="display:flex;align-items:center;gap:.8em">'+
      '<img src="assets/expansion-'+file+'-portrait.jpg" alt="Portrait of '+person+'" style="width:auto;height:clamp(64px,12vh,118px)">'+
      '<div><div style="font-weight:600">'+person+'</div><div class="caption">'+affiliation+'</div></div></div>';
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
        html:layout(original('slipher-table.png','Four 1912 observations of Andromeda from the Lowell Observatory Bulletin. The final line gives a mean velocity of minus 300 kilometres per second.','100%'),
          portrait('slipher','Vesto Slipher','Lowell Observatory')+
          caption('Andromeda’s absorption lines, compared with sunlight reflected from Saturn. Velocities in km/s.')),
        notes:'Stay with the very same spiral. Our narrative returns to 1912, before Hubble could place it beyond the Milky Way. Look for the repeated sign in Slipher’s original table. He compared the pattern of dark absorption lines with a reference spectrum of sunlight reflected from Saturn. The displacement toward shorter wavelengths implied approach. Its small fractional shift, about −0.001, corresponds to roughly −300 km/s. The plates could measure this without any adopted distance. A single approach permits many motions of the surrounding population. Ask which sign the next spiral must have. Wait for someone to say that we have no such rule.'
      },
      {
        name:'Twenty-five spirals have velocities but no distance axis',
        html:layout(slipherCatalogue(),tag('LOWELL OBSERVATORY · 1917')+
          takeaway('Which column would you add?')+caption('NGC 224 is Andromeda. Positive velocities mean recession.')),
        notes:'Locate NGC 224 in the second row on the left. Which sign dominates the two velocity columns? Twenty-one of Slipher’s 25 objects had positive radial velocities. His selection clustered on the sky. He considered whether our own stellar system’s motion could contribute a directional drift. Compare opposite directions to isolate such a dipole. If there is also a systematic recession that grows outward, the missing column is distance measured independently of spectral shift. Wirtz examined apparent diameters and Lundmark estimated relative distances in 1924, both in the context of de Sitter cosmology. Early correlations were uncertain. Leave the missing distance column open.'
      },
      {
        name:'Lemaître turns the missing distance into a prediction',
        html:layout(slipherCatalogue(),portrait('lemaitre','Georges Lemaître','University of Louvain · 1927')+
          tex(String.raw`cz\simeq H_0 D`)+caption('For nearby galaxies following the expansion.')),
        notes:'Keep Slipher’s 1917 table in view. Lemaître drew on a later catalogue to supply velocities for his larger sample. Friedmann in 1922 had derived possible time-varying cosmic radii from Einstein’s equations. Lemaître, working independently, connected expansion to observables in 1927. Light stretches in transit between galaxies following the expansion. A ≈1 percent growth during flight produces ≈1 percent redshift. For nearby sources a longer trip means more stretching, so cz is approximately proportional to present distance D. H₀ is the present fractional growth rate, c the speed of light and z the fractional wavelength shift. Lemaître joined Hubble’s brightness estimates to Strömberg’s velocity compilation, drawing substantially on Slipher, for 42 nebulae. He found about 625 km/s/Mpc with weighting, 575 without. He emphasized that the scatter allowed a scale estimate when proportionality was assumed. Predict the pattern for a new sample with independent distances. Look for an average trend despite individual orbital motions.'
      },
      {
        name:'Construct one row of Hubble’s 1929 comparison',
        html:layout(sheet('hubble-rows.png','The first six entries of Hubble’s Table 1. NGC 224, highlighted, has r = 0.275 and v = −220.',
          markedRow(1.4,86.2,97,12)),tag('MOUNT WILSON · 1929')+
          takeaway('NGC 224')+caption('Hubble estimated distance from starlight, in millions of parsecs. Humason measured velocity from a new spectrum, in km/s.')),
        notes:'Find Andromeda in the last highlighted row from Hubble’s Table 1. This is a later determination by Milton Humason. Its −220 km/s and Slipher’s original −300 both imply approach. Follow the row left to the new distance column. The estimate of 0.275 Mpc uses the historical brightness scale. The paper combines stellar distances, brightest-star estimates and cluster membership with spectroscopic velocities. Most of the historical velocities came through Slipher’s programme. Hubble and Humason worked at Mount Wilson, then operated by the Carnegie Institution of Washington. If our own motion contributes to the shifts, remove its directional component. Once that is done, could distant galaxies recede on average even though this neighbour approaches?'
      },
      {
        name:'Predict the far side of Hubble’s original diagram',
        html:layout(hubbleFigure(true),tag('HUBBLE · MOUNT WILSON, 1929')+
          caption('Velocities now include a correction for the Sun’s motion. Filled dots are individual galaxies. Open circles are groups.')),
        notes:'Move from the measured velocities in the table to the solar-motion-corrected velocities in the printed Figure 1. Near the origin some objects still approach. The figure does not label NGC 224 individually. Point to the nearby group, without assigning a particular dot to M31. Hubble printed his fitted lines. Ask what the distant observations could do to those lines. If random local motions or our own directional drift were the whole story, must the far galaxies lie systematically higher? Ask someone to point to the range they expect at two million parsecs, keeping the horizontal and vertical scales in view.'
      },
      {
        name:'Reveal the distant galaxies on the published diagram',
        html:layout(hubbleFigure(false),tag('HUBBLE · MOUNT WILSON, 1929')+
          caption('The four galaxies at two million parsecs share one estimated distance to the Virgo Cluster.')+
          tex(String.raw`cz\simeq H_0 D`)),
        notes:'The cover lifts from the identical print. Compare the spread at the right with the near group. Four cluster members share an estimated distance, so this far column has less independent leverage than four separate calibrations. Shapley supplied the distances to the Magellanic Clouds. Hubble obtained a slope of 465 ± 50 km/s/Mpc with individual galaxies and 513 ± 60 with nine groups, while fitting a directional term for the Sun’s motion. The cross represents a separate average for 22 without individual distances. Hubble discussed a possible de Sitter effect and treated its interpretation cautiously. Humason then pushed the spectra to greater distances. Later stellar calibrations reduced the numerical slope greatly. In an expanding model, the measured local trend gives a present rate. Could two universes share that rate and have different past densities?'
      },
      {
        name:'Look back along one expanding volume',
        html:layout(densityBoxes(false),tag('SAME EXPANSION RATE TODAY')+
          takeaway('How much matter was in each smaller volume?')+
          caption('Half the edge length gives one eighth the volume.')),
        notes:'Both pictures represent a chosen region bounded by the same comoving markers in each model. Dots measure mass, not galaxies. Match today’s density, size and expansion rate in both. A past size specifies a stage of expansion and need not occur at the same lookback time in each model. By 1948 Bondi and Gold had proposed an expanding steady-state universe, with a separate field-theory treatment from Hoyle. Expansion makes room for newly created matter so average density stays the same at every epoch. Alternatively matter can be conserved in the expanding volume. At half the length in each direction, how many of today’s eight units of mass were present in each picture? Do not advance before the audience chooses two counts.'
      },
      {
        name:'Eight units or one at half-size',
        html:layout(densityBoxes(true),takeaway('Which history needs new matter?')+
          caption('Both have the same expansion rate today.')),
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
      {label:'V. M. Slipher · Nebulae (1917)',url:'https://www.roe.ac.uk/~jap/slipher/slipher_1917.pdf',detail:'Proceedings of the American Philosophical Society 56, pp. 403–409. Original printed Table I, p. 405, cropped from the page with a translucent highlight on NGC 224. US public domain. Slipher discusses uneven sky coverage and the possible observer drift on pp. 408–409.'},
      {label:'Portrait of Vesto Melvin Slipher, circa 1905',url:'https://commons.wikimedia.org/wiki/File:Portrait_of_Vesto_Melvin_Slipher_(c._1905).jpg',detail:'Unknown photographer. American Institute of Physics, Emilio Segrè Visual Archives (repository record 53786). US public domain. AIP also permits reuse with attribution. Reduced without cropping.'},
      {label:'Georges Lemaître at Caltech, 1933',url:'https://commons.wikimedia.org/wiki/File:Lemaitre.jpg',detail:'Unknown photographer, probably a Caltech employee. Extract from the group photograph with Millikan and Einstein, cropped by Artistosteles. Public-domain designation on the file record. Reduced for projection. This portrait postdates the Louvain paper.'},
      {label:'A. Friedmann · On the curvature of space (1922)',url:'https://lorentz.leidenuniv.nl/history/Friedmann_archive/',detail:'Leiden archive of Friedmann’s original manuscript and correspondence about dynamical world models.'},
      {label:'C. Wirtz · De Sitter cosmology and radial motions (1924)',url:'https://doi.org/10.1002/asna.19242220203',detail:'An early examination of spiral nebula velocities and apparent angular dimensions.'},
      {label:'K. Lundmark · The determination of the curvature of space-time in de Sitter’s world (1924)',url:'https://doi.org/10.1093/mnras/84.9.747',detail:'Early comparison of nebular velocities and estimated relative distances, including a diagram.'},
      {label:'G. Strömberg · Analysis of radial velocities (1925)',url:'https://adsabs.harvard.edu/pdf/1925apj....61..353s',detail:'Velocity compilation used by Lemaître.'},
      {label:'G. Lemaître · A homogeneous universe of constant mass and increasing radius (1927)',url:'https://physics.umd.edu/grt/taj/675e/Lemaitre1927.pdf',detail:'Complete translation of the 1927 paper, equations 22–24 and footnote 8. Expansion, the nearby relation, the 42-object combination and its scatter. The slide uses modern symbols.'},
      {label:'E. Hubble · A relation between distance and radial velocity among extra-galactic nebulae (1929)',url:'https://doi.org/10.1073/pnas.15.3.168',detail:'PNAS 15, pp. 168–173. Table 1, p. 169, cropped to the first six objects and first four columns, with NGC 224 highlighted. Figure 1, p. 172, uses solar-motion-corrected velocities. US public domain.'},
      {label:'Hubble · original page scans used here',url:'https://www.astro.rug.nl/~weygaert/tim1publication/cosmic_origins/hubble.1929.pdf',detail:'Table and Figure 1 cropped from the printed pages and reduced for projection. A removable cover over the right side of Figure 1 conceals the farther galaxies for the prediction. Both axes and all visible near points stay registered.'},
      {label:'H. Bondi & T. Gold · The steady-state theory of the expanding universe (1948)',url:'https://doi.org/10.1093/mnras/108.3.252',detail:'Sections 2.5–2.6 discuss density and creation. The two comoving cubes are an original explanatory drawing. Equal dots denote equal mass, with eight arbitrary units today.'},
      {label:'F. Hoyle · A new model for the expanding universe (1948)',url:'https://doi.org/10.1093/mnras/108.5.372',detail:'Separate field-equation formulation of an expanding universe with continuous creation.'},
      {label:'R. A. Alpher & R. Herman · Evolution of the universe (1948)',url:'https://doi.org/10.1038/162774b0',detail:'Estimate of a present radiation temperature of order 5 K from an early hot phase.'}
    ]
  });
}
