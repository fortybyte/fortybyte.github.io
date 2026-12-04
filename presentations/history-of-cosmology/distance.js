/* Historical magnitudes are photographic. In these plots higher means brighter. */
{
  const amber = '#eeb873';
  const ink = '#efeee7';
  const grey = '#aaa9a2';
  const cool = '#8fcad4';
  const img = (file, alt, style = '') => `<img src="assets/distance-${file}.jpg" alt="${alt}" style="${style}">`;
  // Keep the photograph and graph boxes registered while phone captions change height.
  const stableStyle = document.createElement('style');
  stableStyle.textContent = '@media(max-width:700px) and (orientation:portrait){.layout.dist-hold{grid-template-rows:auto 22dvh}.layout.dist-plate{grid-template-rows:auto 35dvh}.layout.dist-hold>.aside,.layout.dist-plate>.aside{align-self:start}}';
  document.head.append(stableStyle);
  const tag = s => `<p class="tag">${s}</p>`;
  const caption = s => `<p class="caption">${s}</p>`;
  const big = s => `<p class="value">${s}</p>`;
  const line = s => `<p class="takeaway">${s}</p>`;
  const layout = (visual, aside, mode = 'dist-hold') => `<div class="layout ${mode}"><div class="visual">${visual}</div><div class="aside">${aside}</div></div>`;
  const tex = s => `<div data-tex="${s}"></div>`;
  const svg = (vb, alt, body) => `<svg class="chart" viewBox="0 0 ${vb}" role="img" aria-label="${alt}" fill="${ink}" font-family="Fira,sans-serif">${body}</svg>`;
  const label = (x,y,s,opts='') => `<text x="${x}" y="${y}" font-size="19" ${opts}>${s}</text>`;
  const rule = (x1,y1,x2,y2,c,more='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" ${more}/>`;
  // Leavitt, Harvard College Observatory Circular 173 (1912), Table I. Period, maximum magnitude.
  const stars = [
    [1.25336,14.8],[1.6637,14.8],[1.7620,14.8],[1.87502,15.1],[2.17352,14.7],
    [2.913,14.4],[3.501,14.7],[4.2897,14.6],[4.547,14.3],[4.9866,14.3],
    [5.311,14.4],[5.323,14.3],[6.2926,13.8],[6.650,14.1],[7.483,14.0],
    [8.397,13.9],[10.336,13.6],[11.645,13.4],[12.417,13.8],[13.08,13.4],
    [13.47,13.4],[16.75,13.0],[31.94,12.2],[65.8,11.4],[127.0,11.2]
  ];
  function leavitt(complete) {
    const x = p => 67 + Math.log10(p) * 222;
    const y = m => 55 + (m-11)*52;
    let field = label(25,24,'Peak photographic magnitude · brighter ↑') + rule(67,48,67,290,grey) + rule(67,290,552,290,grey);
    for (const m of [11,12,13,14,15]) {
      field += label(51,y(m)+6,m,'text-anchor="end"') + rule(67,y(m),552,y(m),'#393a36');
    }
    for (const p of [1,3,10,30,100]) field += rule(x(p),290,x(p),296,grey)+label(x(p),322,p,'text-anchor="middle"');
    field += label(310,357,'Days per cycle · logarithmic scale','text-anchor="middle"');
    const points = complete ? stars : stars.slice(0,22);
    for (const [p,m] of points) field += `<circle cx="${x(p)}" cy="${y(m)}" r="${p===31.94?7:4.8}" fill="${p===31.94?amber:cool}"/>`;
    field += rule(x(31.94),48,x(31.94),290,amber,'stroke-dasharray="4 6" opacity=".65"');
    if (complete) field += label(x(31.94)-13,y(12.2)-12,'HV 823','text-anchor="end" fill="'+amber+'"');
    return svg('590 375','Small Magellanic Cloud stars plotted by period and apparent magnitude at maximum light',field);
  }
  // Shapley (1918), Table IX. Bins start at 45° and advance by 15° in his longitude system.
  function clusters() {
    const counts = [0,0,0,0,0,0,0,0,0,0,1,3,2,2,3,5,1,9,17,12,4,2,3,5];
    const dx=21.5, left=45, bottom=248;
    let field=label(26,28,'Globular clusters seen from the Sun')+rule(left,bottom,left+24*dx,bottom,grey);
    counts.forEach((n,i)=>{
      const h=n*10;
      field+=`<rect x="${left+i*dx+1}" y="${bottom-h}" width="${dx-2}" height="${Math.max(h,1)}" fill="${n===17?amber:cool}"/>`;
    });
    for(const [i,v] of [[0,'45°'],[6,'135°'],[12,'225°'],[18,'315°'],[24,'45°']]) field+=label(left+i*dx,bottom+27,v,'text-anchor="middle"');
    field+=label(left+18.5*dx,65,'17','text-anchor="middle" fill="'+amber+'"')+label(305,320,'Direction around the sky · 15° bins','text-anchor="middle"');
    return svg('600 345','Counts of Shapley’s 69 clusters by old Galactic longitude. Ten empty bins, then a peak of 17 toward Sagittarius.',field);
  }
  const field = img('v1-field','V1 marked between two short strokes on a photographic negative from Mount Wilson, 4 August 1924.');
  const v1 = (right) => layout(`<figure style="width:100%;text-align:center">${field}${caption('Andromeda · V1 near minimum light · 4 August 1924')}</figure>`,right,'dist-plate');
  const ruler = result => {
    const start=44, end=520, scale=476/1000000;
    const x=ly=>start+ly*scale;
    let s=label(start,37,'Historical estimates · light-years');
    s+=label(start,97,'Across Shapley’s Milky Way') + rule(start,123,x(300000),123,cool,'stroke-width="7"')+label(start,157,'≈ 300,000');
    s+=label(start,221,'From the Sun to Andromeda')+rule(start,247,end,247,'#55564f','stroke-width="1"');
    if (result) s+=rule(start,247,x(930000),247,amber,'stroke-width="7"')+label(x(930000),283,'≈ 930,000','text-anchor="end" fill="'+amber+'"');
    return svg('570 315','A shared linear ruler compares the entire historical Galactic diameter with the distance to Andromeda.',s);
  };
  const matching = svg('575 280','Two stars with nearly equal periods, showing their measured magnitudes at peak brightness',
    label(16,44,'Photographic plates')+label(288,44,'Period','text-anchor="middle"')+label(477,44,'Peak mag.','text-anchor="middle"')+
    rule(14,67,556,67,'#62635f')+label(15,118,'Cloud · HV 823')+label(288,118,'31.94 d','text-anchor="middle" fill="'+amber+'"')+label(477,118,'12.2','text-anchor="middle"')+
    rule(14,146,556,146,'#393a36')+label(15,200,'Andromeda · V1')+label(288,200,'31.41 d','text-anchor="middle" fill="'+amber+'"')+label(477,200,'18.2','text-anchor="middle"')+
    label(557,257,'Larger magnitude = fainter','text-anchor="end" fill="'+grey+'"'));
  registerEpisode({
    name:'A star gives Andromeda a distance',
    frames:[
      {name:'Andromeda on a four-hour exposure',html:layout(img('roberts','Isaac Roberts’s 1888 four-hour exposure, reproduced on a period print. A bright oval has faint arms and lanes.'),tag('29 DECEMBER 1888')+line('The nebula in Andromeda')+caption('Four hours on one photographic plate.')),
        notes:'After this sequence a listener can use a pulsation period, a calibrated luminosity and a measured brightness to tell a star system beyond the Milky Way from a nebula within it. Begin with the print and let people find the lanes. From inside the Milky Way, a small nearby system and a much larger distant one can cover the same angle. A dim light can be intrinsically weak or far away. Which measurement would break that ambiguity? Pause. Even the size of our own stellar system was under dispute. First we need a source that tells us something about its own light.'},
      {name:'Make a prediction inside one cloud',html:layout(leavitt(false),tag('SMALL MAGELLANIC CLOUD · 1912')+line('Where should a 32-day star land?')+caption('These stars share nearly the same distance. Three long-period stars are hidden.')),
        notes:'Change fields explicitly. These are stars in the Small Magellanic Cloud, not stars in the opening photograph. Leavitt found them on Harvard’s plates from Arequipa, Peru. Pick any dot: horizontal is time from one maximum to the next, vertical is peak brightness at Earth. The magnitude scale runs brighter upward. Leavitt had noticed the trend in 1908. The 1912 circular gives 25 periods. We have hidden the three longest. Trace the direction from a two-day to a ten-day star, then predict a peak for a star near 32 days at the dashed line. If the Cloud members lie at similar distances, what would the trend say about their emitted light?'},
      {name:'Inspect the three withheld stars',html:layout(leavitt(true),tag('SMALL MAGELLANIC CLOUD · 1912')+line('Where did the long-period stars land?')),
        notes:'Stay on the same axes. Let the room read the new marks before giving a value. Ask someone to trace up the dashed period line, then left to the magnitude axis. What common condition allows a brightness ordering to become a luminosity ordering here? The next advance records one star for a later comparison.'},
      {name:'Reveal Leavitt’s long-period stars',html:layout(leavitt(true),tag('HV 823 · SMALL MAGELLANIC CLOUD')+big('31.94 days')+caption('Magnitude 12.2 at its brightest.')),
        notes:'Keep the axes still. The long-period stars land on the bright side; HV 823 is the amber point. Treat the stars as approximately equally distant. Their period then ranks their intrinsic luminosities. The common distance is still unknown, so sliding every star to another distance would change their inferred luminosities together. Ask what could set the absolute scale. Hertzsprung, Russell and Shapley used motions of nearby Galactic Cepheids to help fix a zero point. This was a statistical calibration and a major source of uncertainty. Keep HV 823’s period in mind.'},
      {name:'Look back at our position',html:layout(clusters(),tag('SHAPLEY’S SAMPLE · 1918')+line('Where would you look for the centre?')+caption('69 globular clusters. Each bin spans the same angle in Galactic longitude.')),
        notes:'Turn back to the Milky Way. These are different objects: spherical clusters containing many stars. Look for the most crowded part of the sky and for the long empty sector. The angles alone allow selection effects and obscuring dust. Shapley added distance estimates from variables, bright stars and cluster diameters, then plotted the system in three dimensions. The cluster system centred toward Sagittarius, far from the Sun. The historical longitude scale differs from the modern one. What would a distance to Andromeda have to exceed to put it outside even an enormous Milky Way?'},
      {name:'Two scales for the same spiral',html:layout(clusters(),tag('THE SCALE OF THE UNIVERSE · 1920–21')+line('Our Sun sits off-centre.')+caption('Adding cluster distances put the centre toward Sagittarius. Shapley estimated 300,000 light-years across the Milky Way.')),
        notes:'The amber peak is still in the same place. Shapley’s large stellar system left room for spirals to be comparatively nearby; he questioned the idea that each was a distant Milky Way. The suspiciously bright 1885 event in Andromeda and van Maanen’s claimed internal spiral motions seemed troublesome for the distant interpretation. Curtis emphasized numerous faint novae and treated spirals as separate stellar systems. Lundmark had estimated a large distance from novae in work dated 1919 and published in 1920. Öpik would derive 450,000 parsecs in 1922 from rotation and a mass-to-light assumption. These were live inferences before the Cepheids. Shapley’s diameter was substantially too large, but supplies a deliberately generous test. Return to the opening spiral and look for a repeatable clock.'},
      {name:'One point in the Andromeda field',html:v1(tag('MOUNT WILSON · 100-INCH REFLECTOR')+line('A flare, or a clock?')),
        notes:'Find V1 between the two short ink strokes at the top of the negative. Darker star images register more light. Hubble initially marked its October 1923 appearance as a possible nova, then compared earlier plates. This particular image is the 1924 follow-up published in 1929, with the star near minimum. How could repeated observations distinguish a nova eruption from a star that pulses? Ask what feature should recur, and wait. The cross marks 77 and 78 are nova positions, not comparison stars.'},
      {name:'Give the plate a time axis',html:v1(tag('V1 · LIGHT FROM MANY PLATES')+img('v1-curve','Original folded photographic light curve for V1. Marks cluster around a steep rise, a broad decline, and the next maximum at about day 31.','width:100%;max-width:20em;max-height:29vh;object-fit:contain;align-self:flex-start')+caption('Repeated cycles overlaid · days → · brighter ↑')),
        notes:'Keep the locating plate visible. Each dot in the graph is a photographic magnitude of that same star. The horizontal axis gives days within the repeating cycle. Observations from many dates were folded together; points repeated around the boundaries make the shape easier to see. They do not represent one uninterrupted month of observation. Find a peak, the gradual fade and the next peak, about 31 days later. This recurrent asymmetric curve and its amplitude supported a Cepheid identification. Hubble published 31.41 days for V1 in 1925. Which star already on our screen had almost exactly that period?'},
      {name:'Match clocks across the two fields',html:layout(matching,tag('TWO STARS AT MAXIMUM LIGHT')+line('Similar periods. Different brightness at Earth.')),
        notes:'Bring back Leavitt’s HV 823 alongside V1. Ask which looks fainter and which is likely farther if the same Cepheid relation applies and extinction is small. Treat this as a directional comparison; the old photographic scales are provisional, intrinsic scatter matters, and two stars are not Hubble’s distance fit. The unanswered question is an absolute distance in parsecs. Hubble used multiple Andromeda Cepheids and Shapley’s calibrated relation. His 1925 comparison converted visual to photographic magnitudes and corrected the measured maxima using the typical variability range.'},
      {name:'Set a generous boundary',html:layout(ruler(false),tag('ANDROMEDA CEPHEIDS · 1925')+tex(String.raw`m-M=5\log_{10}\!\left(\frac{d}{10\,\mathrm{pc}}\right)`)+big('≈ 22.3 mag')+caption('Observed minus calibrated absolute magnitude, using the ensemble.')),
        notes:'Draw attention to the short cyan bar. It is the entire diameter estimated by Shapley. A full diameter is a conservative upper bound on the distance to any point inside from an observer within. The equation uses the corrected apparent magnitude minus the expected absolute magnitude at ten parsecs, with negligible absorption assumed. Hubble’s provisional offset was about 22.3 magnitudes. For an audience calculating: 10 times ten to the power 22.3/5 gives about 290,000 parsecs; one parsec is 3.26 light-years. Will the amber distance fit? Hold.'},
      {name:'Carry Andromeda into the spectrograph',html:layout(ruler(true),tag('ANDROMEDA CEPHEIDS · 1925')+big('285,000 pc')+line('Andromeda lies beyond our Galaxy.')),
        notes:'With the same ruler, reveal Hubble’s published estimate of 285,000 parsecs or roughly 930,000 light-years. His quoted modulus and distance are rounded. The margin over the proposed Galactic span is more than a factor of three. This identifies one separate stellar system, conditional on membership and the stellar luminosity calibration. Later improvements increased the distance to roughly 0.77 Mpc. Those revisions did not erase the separation. Stay with Andromeda. Its spectrum had already been measured a decade earlier. Does a distant stellar system have to be moving away? One galaxy can answer for itself. What would it take to find a pattern across many?'}
    ],
    credits:[
      {label:'Isaac Roberts · Andromeda, 29 December 1888',url:'https://commons.wikimedia.org/wiki/File:Andromeda_Nebula_-_Isaac_Roberts,_29_December_1888.jpg',detail:'Plate XV, Cassell lithographic reproduction of the four-hour photograph. Public-domain print. Cropped to the image, plate number and original caption.'},
      {label:'Henrietta Swan Leavitt · 1908 catalogue and first trend',url:'https://ui.adsabs.harvard.edu/abs/1908AnHar..60...87L/abstract',detail:'1777 Variables in the Magellanic Clouds, Harvard Annals 60. Table VI and discussion.'},
      {label:'Henrietta Swan Leavitt · 25 variables in the Small Magellanic Cloud, 1912',url:'https://imagine.gsfc.nasa.gov/educators/programs/cosmictimes/downloads/lessons/1929/leavitt_paper.pdf',detail:'Harvard College Observatory Circular 173, issued by E. C. Pickering. Original plot redrawn from the period and maximum-light columns of Table I. HV 823 is highlighted.'},
      {label:'Harlow Shapley · Galactic Cepheid calibration and cluster scale',url:'https://articles.adsabs.harvard.edu/pdf/1918PASP...30...42S',detail:'Shapley’s 1918 account credits Hertzsprung and Russell with independent statistical luminosity estimates.'},
      {label:'Harlow Shapley · Distribution of 69 globular clusters, 1918',url:'https://adsabs.harvard.edu/pdf/1918ApJ....48..154S',detail:'ApJ 48, 154–181. Counts in 15° bins from Table IX on p. 170, replotted around one full circle of historical Galactic longitude; Figures 2 and 4 add the distance information.'},
      {label:'Harlow Shapley and Heber Curtis · The scale of the universe',url:'https://www.aldebaran.cz/astrofyzika/struktury/blizky/velka-debata.pdf',detail:'1921 published arguments after the April 1920 meeting. The approximate 300,000-light-year diameter is Shapley’s historical scale.'},
      {label:'Knut Lundmark · Nova comparison, 1919–20',url:'https://knutlundmark.se/index.php/en/career/phd-thesis',detail:'The Relations of the Globular Clusters and Spiral Nebulae to the Stellar System. Nova luminosities gave an earlier estimate for Andromeda.'},
      {label:'Ernst Öpik · A dynamical estimate, 1922',url:'https://articles.adsabs.harvard.edu/pdf/1922ApJ....55..406O',detail:'ApJ 55, 406–410. Rotation and an assumed mass-to-light ratio gave 450,000 parsecs.'},
      {label:'Edwin Hubble · Original 1923 discovery plate',url:'https://carnegiescience.edu/about/history/archives/plate-archives/m31var',detail:'Carnegie Science archive, Hooker 100-inch plate H335H. Source for the crossed-out nova identification. The projected field is the separately published 1924 exposure.'},
      {label:'Edwin Hubble · Cepheids in Spiral Nebulae, 1925',url:'https://articles.adsabs.harvard.edu/pdf/1925Obs....48..139H',detail:'The Observatory 48, 139–142. Table II gives V1’s 31.41-day period and 18.2 photographic maximum. Page 142 gives the rounded ensemble distance modulus and 285,000-parsec distance. Ruler replot uses the paper’s light-year conversion.'},
      {label:'Edwin Hubble · A Spiral Nebula as a Stellar System, Messier 31, 1929',url:'https://articles.adsabs.harvard.edu/pdf/1929ApJ....69..103H',detail:'ApJ 69, 103–158. Plate VI, upper panel, 4 August 1924 negative, and Figure 1, lower left, V1’s folded photographic light curve. Cropped from the public-domain 1929 publication via NASA ADS. Plate orientation retained, north at left. Archive location marks and graph axes retained.'},
      {label:'A. G. Riess and colleagues · Later near-infrared M31 Cepheid distance',url:'https://doi.org/10.1088/0004-637X/745/2/156',detail:'WFC3 observations give 765 ± 28 kpc. Used only in the retrospective speaker note.'}
    ]
  });
}
