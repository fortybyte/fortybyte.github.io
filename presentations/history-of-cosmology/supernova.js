'use strict';
(() => {
  const img=(code,description)=>'<img src="assets/sn-'+code+'.png" alt="'+description+'">';
  const triptych=phase=>{
    const panels=[
      ['feb','February 1997','Cerro Tololo','The marked position in the February exposure.'],
      ['mar','March','Cerro Tololo','A new point of light between the two white arrows in the March exposure.'],
      ['hst','April–May','Hubble Space Telescope','Hubble follow-up exposure of the fading supernova and host, with the source inset.']
    ];
    return '<div class="sn-observation"><div class="sn-strip">'+panels.map(([id,date,where,alt],i)=>
      '<figure class="'+(i>phase?'pending':'')+'">'+img(id,alt)+'<figcaption>'+date+'<small>'+where+'</small></figcaption></figure>').join('')+
      '</div><div class="sn-register">'+(phase>=2?'<span>SN 1997ap</span><span data-reveal>Redshift <b>0.83</b></span><span data-reveal>Corrected peak <b>24.32 ± 0.22 mag</b></span>':'')+'</div></div>';
  };
  const descriptions = [
    'Sixteen nearby Calán/Tololo supernovae with uncertainties cluster around the slowing-model prediction at zero.',
    'The recently accelerating comparison predicts fainter supernovae than the slowing model at large redshift.',
    'SN 1997ap sits slightly above the slowing line. Its uncertainty spans both predictions.',
    'The 38 distant Supernova Cosmology Project events join the 16 nearby calibrators. Most points between redshift 0.35 and 0.65 are above zero.'
  ];
  const discoveryAnchor='<div class="sn-object">'+img('mar','March discovery exposure of SN 1997ap')+
    '<div>SN 1997ap<br><small>z = 0.83<br>24.32 mag</small></div></div>';
  function graph(phase, annotation) {
    return '<div class="sn-evidence"><div><img class="sn-graph" style="height:auto;object-fit:contain" src="assets/sn-residual-'+phase+
      '.svg" alt="'+descriptions[phase]+'"></div><aside>'+discoveryAnchor+annotation+'</aside></div>';
  }
  function team(person,name,affiliation,credit,result) {
    return '<section style="display:grid;align-content:start;justify-items:start;gap:.45em">'+
      '<img src="assets/sn-person-'+person+'.jpg" alt="Portrait of '+name+'" style="height:clamp(70px,20vh,215px);width:auto">'+
      '<div><b>'+name+'</b><p class="caption">'+affiliation+'</p></div>'+
      '<p class="tag" style="margin-top:.55em">'+credit+'</p><p style="max-width:18em">'+result+'</p></section>';
  }
  function independentComparison() {
    const reports=team('schmidt','Brian Schmidt','Mount Stromlo Observatory · High-Z team leader',
      'RIESS ET AL. · 1998','Their distant supernovae were 10–15% farther than expected.')+
      team('perlmutter','Saul Perlmutter','Berkeley Lab · Supernova Cosmology Project leader',
      'PERLMUTTER ET AL. · 1999','Our comparison of '+snReadings.binCount+' of their supernovae gives about '+snReadings.percent+'% farther.');
    return '<div style="max-width:1340px;width:100%;margin:auto;display:grid;gap:clamp(20px,5vh,55px)">'+
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6vw">'+reports+'</div>'+
      '<div><p class="caption">Both comparisons use a low-density universe with no cosmological constant.</p>'+
      '<p class="takeaway" style="margin-top:.45em">The distances favor recent acceleration.</p></div></div>';
  }
  registerEpisode({
    name:'Supernovae and the bend in the Hubble diagram',
    frames:[
      {name:'Could the distance scale reach further?',html:triptych(0),notes:'Return to a familiar operation. Examine the same patch of sky twice. The microwave spectrum records an earlier thermal stage, but can we measure how quickly the universe moved between then and now? The nearby galaxy relation gives a local slope. To test change, each distant galaxy needs both a redshift and an independent distance. Cepheids become hard to measure at these distances. Supernovae can briefly rival an entire galaxy. In this projected crop of a real February 1997 CTIO image, fix your eye between the arrows. Predict what will appear in the next exposure. Hold here.'},
      {name:'Find the new light',html:triptych(1),notes:'Give the room three silent seconds. Compare only the sky between the white arrows. The fields show the same position. Which new source in March justifies asking for scarce spectroscopic and follow-up time? The team searched by comparing epochs. A transient alone could be one of several sorts. A spectrum tests whether it is Type Ia and supplies a redshift. CTIO is the Cerro Tololo Inter-American Observatory in Chile. A series of brightness measurements tests how the light curve rises and fades.'},
      {name:'Turn one explosion into a pair of measurements',html:triptych(2),notes:'The later Hubble exposure is at higher resolution. Use the inset and arrows to locate the same event in a new instrument. Perlmutter and the Supernova Cosmology Project reported spectroscopy and light curves for SN 1997ap in 1998. Its redshift is about 0.83. The effective rest-frame B peak comes from the 1999 analysis. Similar Type Ia explosions differ in luminosity. Phillips quantified a relation between decline rate and luminosity. The Calán/Tololo sample provided the nearby comparison. Correct for the light-curve width, bandpass and extinction before using apparent brightness. A larger magnitude means fainter. Ask what a galaxy at this redshift would look like if we extrapolated a slowing expansion matched to the nearby supernovae.'},
      {name:'Use nearby explosions to fix the zero point',html:graph(0,'<div class="caption">16 nearby Calán/Tololo supernovae set the brightness scale.</div>'),notes:'Keep the March discovery exposure in view. The horizontal coordinate for the pictured object will be 0.83. The gray points are the 16 nearby Calán/Tololo SNe retained in the authors’ Fit C. The horizontal zero subtracts the magnitude predicted by an open matter-only model with Ωm = 0.2 and Λ = 0. A point above it is fainter than that prediction at its measured redshift. At low z, departures of different histories are tiny and this sample fixes a common local brightness scale. Ask which vertical direction would correspond to a longer luminosity distance for a standardized explosion.'},
      {name:'Predict where the distant measurements will land',html:graph(1,''),notes:'Hold before revealing the distant supernovae. Start from two hot expanding histories with the same local calibration. One has matter only and slows. A flat comparison with 30% matter and 70% cosmological constant accelerated recently. The latter predicts a larger luminosity distance and thus a fainter apparent magnitude at these redshifts. Distances integrate the intervening expansion and depend on curvature. Choose a region where the two predictions separate. Which side of zero should most distant measurements favor if the matter-only expectation is too bright?'},
      {name:'Place the photographed event on the diagram',html:graph(2,'<div class="sn-result" data-reveal><span>24.32 − '+snReadings.expected.toFixed(2)+' = <b>+'+snReadings.single.toFixed(2)+' mag</b></span></div>'),
       notes:'Follow the discovery image through the subtraction. Use the same redshift on the horizontal axis and subtract the slowing model’s calibrated prediction at that redshift. The circled point is a residual in magnitudes, with a 0.22 mag observational uncertainty. Check both curves against the same error bar. Does this one supernova distinguish them? Before introducing the rest, ask which pattern across many events would decide.'},
      {name:'Read the distant ensemble',html:graph(3,'<div class="caption" data-reveal>38 distant events from the Supernova Cosmology Project.</div>'),notes:'The new filled circles are the 38 distant SCP events in Fit C, with individual quoted uncertainties. Find the circled event at the same redshift as the exposure. One event can agree with more than one history within its error bar. Before interpreting, have someone point to the set around z = 0.4–0.6 and say which side of zero is more crowded. The two teams reported results independently with different analyses and overlapping nearby calibration heritage.'},
      {name:'What the faintness measures',html:graph(3,'<div class="sn-result" data-reveal><small>'+snReadings.binCount+' events at z = 0.35–0.65</small><strong>+'+snReadings.mean.toFixed(2)+' mag</strong><span>about '+snReadings.percent+'% farther than the slowing model</span></div>'),notes:'This is our inverse-variance weighted mean of the '+snReadings.binCount+' Fit C events within the displayed redshift interval, a descriptive check against the Ωm = 0.2 reference normalized to the nearby sample. Convert a magnitude difference to distance ratio using 10 to the power Δm/5. The full fit uses the larger set of 38 distant events and 16 nearby events. Another team had already published an independent result. Before revealing it, ask whether a different search and analysis should recover the same sign. The papers fitted model parameters and tested systematic errors. The two lines here are fixed examples. Hold on the gap. A calibration change, intergalactic dust or a change in the population could also dim a source. Which would alter its color, spectrum or the redshift dependence of the residual?'},
      {name:'Two independent supernova teams',html:independentComparison(),notes:'Name the people by the work. Schmidt at Mount Stromlo and Nicholas Suntzeff at Cerro Tololo founded the High-Z Supernova Search Team. Adam Riess led their 1998 analysis, which drew on 16 high-redshift and 34 nearby supernovae. They reported distances about 10–15% beyond the Ωm = 0.2, Λ = 0 expectation. Perlmutter led the independent Berkeley Lab project. His team submitted its 42-object paper in December 1998 and published in 1999. The 10% on the right is our calculation on a particular bin of their Fit C sample. The two studies used some of the same nearby calibration heritage. Their distant observations and analysis routes provide independent evidence. Under the homogeneous cosmological models tested, a positive cosmological constant fits this trend. A change in the expansion rate over time has become measurable. The observations did not identify a new substance or establish the microscopic cause. Color tests constrain ordinary dust. Grey dust and population evolution prompted additional tests. The orbit of the argument closes here. Ask the room to reconstruct it backwards. What had to be measured besides a spectrum? How did the first spiral supply that missing quantity? What did the radio spectrum test that neither distance diagram could? Which observation would they repeat to stress-test today’s inference? Give a silent hold before opening the end credits.'}
    ],
    credits:[
      {label:'Perlmutter and the Supernova Cosmology Project · SN 1997ap',url:'https://esahubble.org/images/opo9802h/',detail:'S. Perlmutter (Lawrence Berkeley National Laboratory) and NASA/ESA. Cerro Tololo 4 m and HST/WFPC2 exposures. Three individual crops from the published false-color composite. Original arrows and inset retained. ESA/Hubble CC BY 4.0.'},
      {label:'Perlmutter et al. · 1998',url:'https://arxiv.org/abs/astro-ph/9712212',detail:'Discovery and spectroscopy of SN 1997ap at redshift 0.83. The March source becomes one point in the later survey.'},
      {label:'Phillips · 1993',url:'https://doi.org/10.1086/186970',detail:'The absolute magnitudes of Type Ia supernovae. Nearby evidence connecting decline rate and peak luminosity.'},
      {label:'Hamuy et al. · 1996',url:'https://doi.org/10.1086/118190',detail:'Calán/Tololo supernova survey. Nearby Type Ia peak luminosities, decline rate and dispersion.'},
      {label:'Brian Schmidt · portrait by Tim Wetherell',url:'https://commons.wikimedia.org/wiki/File:Brian_Schmidt_portrait_1.jpg',detail:'Portrait, 11 October 2011. Resized without cropping. The image is distributed under CC BY-SA 3.0.'},
      {label:'License for the Brian Schmidt portrait · CC BY-SA 3.0',url:'https://creativecommons.org/licenses/by-sa/3.0/',detail:'Creative Commons Attribution-ShareAlike 3.0 Unported.'},
      {label:'Saul Perlmutter at Berkeley Lab · photograph by Christopher Michel',url:'https://commons.wikimedia.org/wiki/File:Saul_Perlmutter_in_2024_at_Berkeley_Lab_01.jpg',detail:'Portrait, 20 August 2024. Resized without cropping. The image is distributed under CC BY-SA 4.0.'},
      {label:'License for the Saul Perlmutter portrait · CC BY-SA 4.0',url:'https://creativecommons.org/licenses/by-sa/4.0/',detail:'Creative Commons Attribution-ShareAlike 4.0 International.'},
      {label:'Team origins and roles · Royal Swedish Academy of Sciences',url:'https://www.nobelprize.org/uploads/2018/06/advanced-physicsprize2011.pdf',detail:'2011 Nobel Prize scientific background. Schmidt and Suntzeff founded the High-Z team. Schmidt and Perlmutter led the two collaborations.'},
      {label:'Riess et al. · 1998',url:'https://arxiv.org/abs/astro-ph/9805201',detail:'High-Z Supernova Search Team. Distant standardized Type Ia events, comparison with a low-density slowing universe, model fits and systematic tests.'},
      {label:'Perlmutter et al. · 1999',url:'https://arxiv.org/abs/astro-ph/9812133',detail:'Tables 1–2, columns 1, 2, 9, 10, 11. Our Matplotlib panels stage the photographed event before revealing the 54 Fit C measurements with their quoted magnitude errors. Each illustrative FLRW curve independently fits one additive intercept to the 16 nearby events. Curves use (Ωm, ΩΛ) = (0.2, 0) and (0.3, 0.7). Binned comparison is a teaching calculation. Data and selection flags are editable in supernova-data.js. assets/supernova-figure.py generates the four panels and the numerical readouts.'}
    ]
  });
})();
