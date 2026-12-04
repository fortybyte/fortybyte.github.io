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
      {name:'The nebula on Roberts’s plate',html:'<div class="solo"><img src="assets/distance-roberts.jpg" alt="Isaac Roberts’s 1888 print of the Andromeda nebula, with a bright oval and spiral lanes." style="height:86vh;max-height:86vh"></div>',
       notes:'Give the room a moment to find the lanes. Isaac Roberts exposed this photographic plate for four hours on 29 December 1888 at his private observatory at Maghull. A small nearby nebula and a much larger distant stellar system can cover the same angle. What could distinguish them? The physical size of our own stellar system was itself under dispute. Before returning to Andromeda, change fields: look at stars whose arrangement provides a clue to their distance.'},
      {name:'Locate sixteen variable stars on the Cloud',html:layout(cloud,label('BRUCE TELESCOPE · AREQUIPA')+cloudKey),
       notes:'Here is a different field: the Small Magellanic Cloud. Harvard’s station in Arequipa exposed this plate in November 1898. The overlaid circles give approximate positions of the sixteen variables for which Leavitt published periods in 1908. Ask the room to compare the locations with the bright stellar concentration and with the surrounding field. A uniformly spread foreground population would not favor this patch. The search was selective, and the ring positions are approximate on this crowded reproduction. The broader survey also found that the variables followed the Cloud’s contours.'},
      {name:'From the plate in Peru to Leavitt’s desk',html:layout(cloud,leavitt+label('HENRIETTA LEAVITT · HARVARD COLLEGE OBSERVATORY')+line('If these stars belong to one cloud…')),
       notes:'Keep the sky positions fixed. The picture measures directions. The inference that these stars belong to a common system comes from their concentration on that system. We still cannot see its depth. If its line-of-sight depth is small compared with its distance, their distances from us will be nearly equal; then differences in apparent brightness chiefly rank their emitted light. The common distance itself is unknown. At Harvard, Leavitt compared the sequence of plates to time the interval between maxima. In 1908 she noticed a trend; the 1912 circular issued by Pickering presents her expanded sample of 25. What happens to the brightness as the period lengthens?'},
      {name:'Predict the bright phase of a 32-day star',html:layout(leavittFigure(false),label('LEAVITT · HARVARD CIRCULAR 173')+line('32 days')+key('Dashed guide · period of HV 823')),
       notes:'Now examine the two measured brightnesses for each of the 25 stars in the 1912 work. This is Leavitt’s published Figure 2 with the right portion covered. The upper sequence is light at maximum; the lower at minimum. Brighter stars have smaller magnitudes. The horizontal coordinate is the logarithm of the period in days. Slide your eye along the maxima and predict where one more maximum would land at the guide. Ask for a magnitude before advancing.'},
      {name:'Find HV 823 among the newly uncovered stars',html:layout(leavittFigure(true),label('SMALL MAGELLANIC CLOUD')+key('Ring · HV 823 at maximum light')),
       notes:'Let the room read the point on the original revealed plot. Table I reports 31.94 days and a peak photographic magnitude of 12.2. At a shared distance, the long-period stars are intrinsically bright. The graph has given a relative ordering. Move the entire cloud farther away and the same apparent-magnitude measurements would require a brighter absolute scale. An independent luminosity calibration will matter. First, how large is the whole stellar system we live in?'},
      {name:'Find the crowded direction from the Sun',html:layout(shapleyFigure(false),label('HARLOW SHAPLEY · MOUNT WILSON OBSERVATORY')+key('69 globular clusters')),
       notes:'Each bin counts globular clusters in a direction around our sky. Look for the long empty sector and the tallest peak, toward Sagittarius, near 325 degrees on this historical longitude scale. If the Sun lay near the centre of a roughly symmetric system that we could see in all directions, what distribution would you expect? Angular counts alone allow obscuration and selection effects. Ask what coordinate to add to each direction before drawing our position inside the system.'},
      {name:'Put the Sun in Shapley’s cluster system',html:layout(shapleyFigure(true),label('SHAPLEY · 1918')+line('The Sun lies off-centre.')+key('Shapley’s proposed Galactic diameter<br>300,000 light-years')),
       notes:'The horizontal direction to the right is the direction of the peak on the preceding figure. The cross at zero is the Sun. Each dot now occupies a position inferred using a cluster distance. Shapley used variables, bright stars and angular diameters to build that scale. The distribution implies a centre far from the Sun toward Sagittarius. His diameter was too large, but provides a generous boundary for testing Andromeda. Shapley argued some spirals might lie within this large Galaxy. Curtis emphasized faint novae as evidence for separate stellar systems. The very bright event of 1885 in Andromeda and van Maanen’s apparent rotations had complicated that case. Lundmark’s novae and Öpik’s dynamical estimate supplied independent early distance arguments. Which object in Andromeda could be measured by the same method as Leavitt’s stars?'},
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
      {label:'A. G. Riess and colleagues · Later near-infrared M31 Cepheid distance',url:'https://doi.org/10.1088/0004-637X/745/2/156',detail:'WFC3 observations give 765 ± 28 kpc. Used only in the retrospective speaker note.'}
    ]
  });
}
