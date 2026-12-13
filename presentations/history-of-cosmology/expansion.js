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
          caption('Andromeda’s absorption lines, compared with sunlight reflected from Saturn. Velocities in km/s.'))
      },
      {
        name:'Twenty-five spirals have velocities but no distance axis',
        html:layout(slipherCatalogue(),tag('LOWELL OBSERVATORY · 1917')+
          takeaway('Which column would you add?')+caption('NGC 224 is Andromeda. Positive velocities mean recession.'))
      },
      {
        name:'Lemaître turns the missing distance into a prediction',
        html:layout(slipherCatalogue(),portrait('lemaitre','Georges Lemaître','University of Louvain · 1927')+
          tex(String.raw`cz\simeq H_0 D`)+caption('For nearby galaxies following the expansion.'))
      },
      {
        name:'Construct one row of Hubble’s 1929 comparison',
        html:layout(sheet('hubble-rows.png','The first six entries of Hubble’s Table 1. NGC 224, highlighted, has r = 0.275 and v = −220.',
          markedRow(1.4,86.2,97,12)),tag('MOUNT WILSON · 1929')+
          takeaway('NGC 224')+caption('Hubble estimated distance from starlight, in millions of parsecs. Humason measured velocity from a new spectrum, in km/s.'))
      },
      {
        name:'Predict the far side of Hubble’s original diagram',
        html:layout(hubbleFigure(true),tag('HUBBLE · MOUNT WILSON, 1929')+
          caption('Velocities now include a correction for the Sun’s motion. Filled dots are individual galaxies. Open circles are groups.'))
      },
      {
        name:'Reveal the distant galaxies on the published diagram',
        html:layout(hubbleFigure(false),tag('HUBBLE · MOUNT WILSON, 1929')+
          caption('The four galaxies at two million parsecs share one estimated distance to the Virgo Cluster.')+
          tex(String.raw`cz\simeq H_0 D`))
      },
      {
        name:'Look back along one expanding volume',
        html:layout(densityBoxes(false),tag('SAME EXPANSION RATE TODAY')+
          takeaway('How much matter was in each smaller volume?')+
          caption('Half the edge length gives one eighth the volume.'))
      },
      {
        name:'Eight units or one at half-size',
        html:layout(densityBoxes(true),takeaway('Which history needs new matter?')+
          caption('Both have the same expansion rate today.'))
      },
      {
        name:'Make the hot past risk a prediction',
        html:layout(densityBoxes(true),tag('IF THE DENSE PHASE WAS HOT')+
          tex(String.raw`\frac{\lambda_{\rm now}}{\lambda_{\rm then}}=\frac{a_{\rm now}}{a_{\rm then}}`)+
          caption('Light from the hot material would reach us today from every direction, stretched to longer wavelengths.'))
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
