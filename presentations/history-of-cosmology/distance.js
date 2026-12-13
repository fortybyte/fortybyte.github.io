/* Plate I is reproduced at its printed aspect. Positions are in the original
   Table II arcseconds, selected by membership in Table VI (periods, 1908). */
{
  const positions = [
    [818,9220,6297],[821,9570,6141],[823,10077,6567],[824,10734,9857],
    [827,11473,10674],[842,13863,10884],[1374,9884,6726],[1400,10304,10786],
    [1425,10697,10476],[1436,11031,10889],[1446,11146,10941],[1505,11781,12212],
    [1506,11784,11355],[1646,13012,10047],[1649,13021,9944],[1742,13640,10519]
  ];
  // Affine registration to the marginal reticle ticks. A ring indicates the
  // approximate patch, since the crowded plate reproduction blends stars.
  const rings = positions.map(([id,x,y]) => {
    const u = 237-x/100, v = 195-y/100;
    return `<circle cx="${153+u*2.936-v*.061}" cy="${55+v*2.937+u*.052}" r="6" fill="none" stroke="#a23b13" stroke-width="2.15"><title>HV ${id}</title></circle>`;
  }).join('');
  const cloud = `<svg role="img" aria-label="Leavitt’s Small Magellanic Cloud field. Sixteen catalogued variables with measured periods are ringed over the stellar concentration." viewBox="0 0 739 582" style="display:block;width:100%;height:76vh">
      <image href="assets/distance-cloud.jpg" width="739" height="582"/><g transform="translate(-100 -27)">${rings}</g></svg>`;
  const label = s => `<p class="tag">${s}</p>`;
  const key = s => `<p class="caption">${s}</p>`;
  const line = s => `<p class="takeaway">${s}</p>`;
  const layout = (left,right) => `<div class="layout"><div class="visual">${left}</div><div class="aside">${right}</div></div>`;
  const cloudKey = key('Circles · 16 variables with measured periods');
  const leavitt = '<img src="assets/distance-person-leavitt.jpg" alt="Henrietta Swan Leavitt seated at work at Harvard College Observatory." style="width:100%;max-height:38vh;object-fit:contain;object-position:left">';
  registerEpisode({
    name:'A star gives Andromeda a distance',
    frames:[
      {name:'The nebula on Roberts’s plate',html:'<div class="solo"><img src="assets/distance-roberts.jpg" alt="Isaac Roberts’s 1888 print of the Andromeda nebula, with a bright oval and spiral lanes." style="height:86vh;max-height:86vh"></div>'},
      {name:'Locate sixteen variable stars on the Cloud',html:layout(cloud,label('BRUCE TELESCOPE · AREQUIPA')+cloudKey)},
      {name:'From the plate in Peru to Leavitt’s desk',html:layout(cloud,leavitt+label('HENRIETTA LEAVITT · HARVARD COLLEGE OBSERVATORY')+line('If these stars belong to one cloud…'))},
      {name:'Predict the bright phase of a 32-day star',html:layout(leavittFigure(false),label('LEAVITT · HARVARD CIRCULAR 173')+line('32 days')+key('Dashed guide · period of HV 823'))},
      {name:'Find HV 823 among the newly uncovered stars',html:layout(leavittFigure(true),label('SMALL MAGELLANIC CLOUD')+key('Ring · HV 823 at maximum light'))},
      {name:'Find the crowded direction from the Sun',html:layout(shapleyFigure(false),label('HARLOW SHAPLEY · MOUNT WILSON OBSERVATORY')+key('69 globular clusters'))},
      {name:'Put the Sun in Shapley’s cluster system',html:layout(shapleyFigure(true),label('SHAPLEY · 1918')+line('The Sun lies off-centre.')+key('Shapley’s proposed Galactic diameter<br>300,000 light-years'))},
      ...historyV1Frames()
    ],
    credits:[
      ...historyV1Credits(),
      {label:'Henrietta Swan Leavitt at Harvard College Observatory',url:'https://airandspace.si.edu/multimedia-gallery/image/leavitthenriettab1jpg',detail:'Margaret Harwood photograph, ca. 1916–17. Shapley Collection, Physics Today Collection, AIP Emilio Segrè Visual Archives. Public-domain US photograph.'},
      {label:'Isaac Roberts · Andromeda, 29 December 1888',url:'https://commons.wikimedia.org/wiki/File:Andromeda_Nebula_-_Isaac_Roberts,_29_December_1888.jpg',detail:'Plate XV, Cassell lithographic reproduction of the four-hour photograph. Public-domain print. Cropped to the image, plate number and original caption.'},
      {label:'Henrietta Swan Leavitt · 1908 catalogue and first trend',url:'https://ui.adsabs.harvard.edu/abs/1908AnHar..60...87L/abstract',detail:'1777 Variables in the Magellanic Clouds, Harvard Annals 60. Plate I (Bruce telescope exposure A3393, Arequipa, 10 November 1898), Table II coordinates, Table VI periods and pp. 107–108. Scan rotated and cropped. Added rings give approximate catalog positions on the printed reticle of the sixteen variables with measured periods in 1908.'},
      {label:'Henrietta Swan Leavitt · 25 variables in the Small Magellanic Cloud, 1912',url:'https://imagine.gsfc.nasa.gov/educators/programs/cosmictimes/downloads/lessons/1929/leavitt_paper.pdf',detail:'Harvard College Observatory Circular 173, issued by E. C. Pickering. Figure 2 from page 3, cropped from the original circular. The prediction covers the three longest periods and the extensions of the fitted lines. A ring picks out the maximum of HV 823.'},
      {label:'Harlow Shapley · Galactic Cepheid calibration and cluster scale',url:'https://articles.adsabs.harvard.edu/pdf/1918PASP...30...42S',detail:'Shapley’s 1918 account credits Hertzsprung and Russell with independent statistical luminosity estimates.'},
      {label:'Harlow Shapley · Distribution of 69 globular clusters, 1918',url:'https://archive.org/details/astrophysicaljou48ameruoft/page/170/mode/2up',detail:'ApJ 48, 154–181. Original Figure 3 (longitude histogram) and Figure 4 (projection after estimating distances), pp. 170–171. Cropped from the printed journal. An added ring locates the original cross for the Sun.'},
      {label:'Harlow Shapley and Heber Curtis · The scale of the universe',url:'https://www.aldebaran.cz/astrofyzika/struktury/blizky/velka-debata.pdf',detail:'1921 published arguments after the April 1920 meeting. The approximate 300,000-light-year diameter is Shapley’s historical scale.'},
      {label:'Knut Lundmark · Nova comparison, 1919–20',url:'https://knutlundmark.se/index.php/en/career/phd-thesis',detail:'The Relations of the Globular Clusters and Spiral Nebulae to the Stellar System. Nova luminosities gave an earlier estimate for Andromeda.'},
      {label:'Ernst Öpik · A dynamical estimate, 1922',url:'https://articles.adsabs.harvard.edu/pdf/1922ApJ....55..406O',detail:'ApJ 55, 406–410. Rotation and an assumed mass-to-light ratio gave 450,000 parsecs.'},
      {label:'Edwin Hubble · Original 1923 discovery plate',url:'https://carnegiescience.edu/about/history/archives/plate-archives/m31var',detail:'Carnegie Science archive, Hooker 100-inch plate H335H. Source for the crossed-out nova identification. The projected field is the separately published 1924 exposure.'},
      {label:'Edwin Hubble · Cepheids in Spiral Nebulae, 1925',url:'https://articles.adsabs.harvard.edu/pdf/1925Obs....48..139H',detail:'The Observatory 48, 139–142. Table II gives V1’s 31.41-day period and 18.2 photographic maximum. Page 142 gives the rounded ensemble distance modulus and 285,000-parsec distance. Ruler replot uses the paper’s light-year conversion.'},
      {label:'Edwin Hubble · A Spiral Nebula as a Stellar System, Messier 31, 1929',url:'https://articles.adsabs.harvard.edu/pdf/1929ApJ....69..103H',detail:'ApJ 69, 103–158. Plate VI, upper panel, 4 August 1924 negative, and Figure 1, lower left, V1’s folded photographic light curve. Cropped from the public-domain 1929 publication via NASA ADS. Plate orientation retained, north at left. Archive location marks and graph axes retained. The added one-period scale under the folded curve uses its original day-axis ticks. The precise 31.41-day label refers to the 1925 table.'},
      {label:'A. G. Riess and colleagues · Later near-infrared M31 Cepheid distance',url:'https://doi.org/10.1088/0004-637X/745/2/156',detail:'WFC3 observations give 765 ± 28 kpc.'}
    ]
  });
}
