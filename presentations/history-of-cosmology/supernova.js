'use strict';
(() => {
  // Dimensionless FLRW luminosity distance D_L H0 / c. Radiation is negligible here.
  function distance(z, matter, vacuum) {
    const curvature=1-matter-vacuum, bins=160, dz=z/bins;
    let chi=0;
    for(let i=0;i<bins;i++){
      const aInv=1+(i+.5)*dz;
      chi+=dz/Math.sqrt(matter*aInv**3+curvature*aInv**2+vacuum);
    }
    const transverse=Math.abs(curvature)<1e-10?chi:Math.sinh(Math.sqrt(curvature)*chi)/Math.sqrt(curvature);
    return (1+z)*transverse;
  }
  const selected=supernovaData.filter(row=>row[4]);
  const local=selected.filter(row=>row[1]<=.101);
  function mean(rows,value){
    const weights=rows.map(row=>1/row[3]**2);
    return rows.reduce((sum,row,i)=>sum+weights[i]*value(row),0)/weights.reduce((a,b)=>a+b,0);
  }
  // Each model independently matches the low-redshift Calán/Tololo sample.
  function calibratedModel(matter,vacuum){
    const shape=z=>5*Math.log10(distance(z,matter,vacuum));
    const intercept=mean(local,row=>row[2]-shape(row[1]));
    return z=>intercept+shape(z);
  }
  const reference=calibratedModel(.2,0), accelerated=calibratedModel(.3,.7);
  const residual=row=>row[2]-reference(row[1]);
  const far=selected.filter(row=>row[1]>=.35 && row[1]<=.65);
  const excess=mean(far,residual), ratio=10**(excess/5);
  const anchor=selected.find(row=>row[0]==='1997ap');
  const img=(code,description)=>'<img src="assets/sn-'+code+'.png" alt="'+description+'">';
  const triptych=phase=>{
    const panels=[
      ['feb','February 1997','CTIO · before','The marked position in the February exposure.'],
      ['mar','March','CTIO · discovery','A new point of light between the two white arrows in the March exposure.'],
      ['hst','April–May','Hubble · follow-up','Hubble follow-up exposure of the fading supernova and host, with the source inset.']
    ];
    return '<div class="sn-observation"><div class="sn-strip">'+panels.map(([id,date,where,alt],i)=>
      '<figure class="'+(i>phase?'pending':'')+'">'+img(id,alt)+'<figcaption>'+date+'<small>'+where+'</small></figcaption></figure>').join('')+
      '</div><div class="sn-register">'+(phase>=2?'<span>SN 1997ap</span><span data-reveal>Redshift <b>0.83</b></span><span data-reveal>Corrected peak <b>24.32 ± 0.22 mag</b></span>':'')+'</div></div>';
  };
  const amber='#efb773',cool='#9ed1d2',ink='#e6e3da',muted='#aaa9a3';
  function plot(phase){
    const left=68,right=687,top=45,bottom=350;
    const x=z=>left+z/.89*(right-left);
    const y=v=>bottom-(v+.8)/2.05*(bottom-top);
    const line=(x1,y1,x2,y2,col,thickness=1,dash='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+col+'" stroke-width="'+thickness+'" stroke-dasharray="'+dash+'"/>';
    const label=(x,y,text,anchor='start',col=muted,size=19)=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" font-size="'+size+'" text-anchor="'+anchor+'">'+text+'</text>';
    let s=label(left,23,'Observed − slowing-model peak magnitude', 'start',ink,22);
    s+=label(right,23,'Fainter ↑','end',muted,20);
    for(const t of [-.5,0,.5,1]){
      s+=line(left,y(t),right,y(t),t===0?ink:'#41413f',t===0?2:1);
      s+=label(left-12,y(t)+6,(t>0?'+':'')+t,'end');
    }
    for(const t of [0,.2,.4,.6,.8])s+=line(x(t),bottom,x(t),bottom+6,muted)+label(x(t),bottom+28,t.toFixed(1),'middle');
    s+=label(right,bottom+54,'Redshift','end',ink,23);
    const sample=phase>=3?selected:phase===2?[...local,anchor]:local;
    if(phase>=1){
      let path='';
      for(let i=0;i<=160;i++){
        const z=.001+.88*i/160;
        path+=(i?' L':'M')+x(z).toFixed(2)+' '+y(accelerated(z)-reference(z)).toFixed(2);
      }
      s+='<path d="'+path+'" stroke="'+cool+'" stroke-width="3.5" fill="none" stroke-dasharray="9 5"/>';
    }
    for(const row of sample){
      const X=x(row[1]),Y=y(residual(row)),err=row[3],near=row[1]<=.101,color=near?'#bcb9b0':'#efb773';
      s+=line(X,y(residual(row)-err),X,y(residual(row)+err),near?'#777770':'#987c57',1.4);
      s+='<circle cx="'+X+'" cy="'+Y+'" r="4.1" fill="'+color+'"><title>SN '+row[0]+', z='+row[1]+', residual '+residual(row).toFixed(2)+' mag</title></circle>';
    }
    if(phase>=2){
      const X=x(anchor[1]),Y=y(residual(anchor));
      s+='<circle cx="'+X+'" cy="'+Y+'" r="9.5" fill="none" stroke="'+amber+'" stroke-width="2.4"/>';
      s+=line(X-5,Y-8,X-18,Y-40,amber,1.6)+label(X-20,Y-46,'1997ap','end',amber,22);
    }
    return '<svg class="sn-graph" viewBox="0 0 720 420" role="img" aria-label="Corrected peak-magnitude residual against the nearby-calibrated, low-density slowing model, plotted against redshift. Positive values are fainter.">'+s+'</svg>';
  }
  const legend=phase=>'<div class="sn-key"><div><i></i>Slowing · matter only</div>'+(phase>=1?'<div><i class="dashed"></i>Recently accelerating · matter + Λ</div>':'')+'</div>';
  function graph(phase,annotation){
    return '<div class="sn-evidence"><div>'+plot(phase)+legend(phase)+'</div><aside><div class="sn-object">'+img('mar','Discovery exposure of SN 1997ap')+'<div>SN 1997ap<br><small>z = 0.83<br>24.32 mag</small></div></div>'+annotation+'</aside></div>';
  }
  registerEpisode({
    name:'Supernovae and the bend in the Hubble diagram',
    frames:[
      {name:'Could the distance scale reach further?',html:triptych(0),notes:'Return to a familiar operation: examine the same patch of sky twice. The microwave spectrum records an earlier thermal stage, but can we measure how quickly the universe moved between then and now? The nearby galaxy relation gives a local slope. To test change, each distant galaxy needs both a redshift and an independent distance. Cepheids become hard to measure at these distances. Supernovae can briefly rival an entire galaxy. In this projected crop of a real February 1997 CTIO image, fix your eye between the arrows. Predict what will appear in the next exposure. Hold here.'},
      {name:'Find the new light',html:triptych(1),notes:'Give the room three silent seconds. Compare only the sky between the white arrows. The fields show the same position. Which new source in March justifies asking for scarce spectroscopic and follow-up time? The team searched by comparing epochs. A transient alone could be one of several sorts. A spectrum tests whether it is Type Ia and supplies a redshift. A series of brightness measurements tests how the light curve rises and fades.'},
      {name:'Turn one explosion into a pair of measurements',html:triptych(2),notes:'The later Hubble exposure is at higher resolution. Use the inset and arrows to locate the same event in a new instrument. Perlmutter and the Supernova Cosmology Project reported spectroscopy and light curves for SN 1997ap in 1998. Its redshift is about 0.83. The effective rest-frame B peak comes from the 1999 analysis. Similar Type Ia explosions differ in luminosity. Phillips quantified a relation between decline rate and luminosity; the Calán/Tololo sample provided the nearby comparison. Correct for the light-curve width, bandpass and extinction before using apparent brightness. A larger magnitude means fainter. Ask what a galaxy at this redshift would look like if we extrapolated a slowing expansion matched to the nearby supernovae.'},
      {name:'Use nearby explosions to fix the zero point',html:graph(0,'<div class="caption">Nearby events set the scale. Subtract the predicted peak at each measured redshift.</div>'),notes:'Keep the March discovery exposure in view. The horizontal coordinate for the pictured object will be 0.83. The gray points are the 16 nearby Calán/Tololo SNe retained in the authors’ Fit C. The horizontal zero subtracts the magnitude predicted by an open matter-only model with Ωm = 0.2 and Λ = 0. A point above it is fainter than that prediction at its measured redshift. At low z, departures of different histories are tiny and this sample fixes a common local brightness scale. Ask which vertical direction would correspond to a longer luminosity distance for a standardized explosion.'},
      {name:'Predict where the distant measurements will land',html:graph(1,'<div class="caption" data-reveal>At the same redshift, a longer luminosity distance makes the peak fainter.</div>'),notes:'Hold before revealing the distant supernovae. Start from two hot expanding histories with the same local calibration. One has matter only and slows. A flat comparison with 30% matter and 70% cosmological constant accelerated recently. The latter predicts a larger luminosity distance and thus a fainter apparent magnitude at these redshifts. Distances integrate the intervening expansion and depend on curvature. Choose a region where the two predictions separate. Which side of zero should most distant measurements favor if the matter-only expectation is too bright?'},
      {name:'Place the photographed event on the diagram',html:graph(2,'<div class="sn-result" data-reveal><small>At z = 0.83</small><span>24.32 − '+reference(anchor[1]).toFixed(2)+' = <b>+'+residual(anchor).toFixed(2)+' mag</b></span><small>Does its error bar reach both curves?</small></div>'),
       notes:'Follow the discovery image through the subtraction. Use the same redshift on the horizontal axis and subtract the slowing model’s calibrated prediction at that redshift. The circled point is a residual in magnitudes, with a 0.22 mag observational uncertainty. Check both curves against the same error bar. Does this one supernova distinguish them? Before introducing the rest, ask which pattern across many events would decide.'},
      {name:'Read the distant ensemble',html:graph(3,'<div class="caption" data-reveal>38 distant events. Where do most of the points fall?</div>'),notes:'The new gold points are the 38 distant SCP events in Fit C, with individual quoted uncertainties. Find the circled event at the same redshift as the exposure. One event can agree with more than one history within its error bar. Before interpreting, have someone point to the set around z = 0.4–0.6 and say which side of zero is more crowded. The two teams reported results independently with different analyses and overlapping nearby calibration heritage.'},
      {name:'What the faintness measures',html:graph(3,'<div class="sn-result" data-reveal><small>At z = 0.35–0.65</small><strong>+'+excess.toFixed(2)+' mag</strong><span>about '+Math.round((ratio-1)*100)+'% farther than the slowing model</span></div>'),notes:'This is our inverse-variance weighted mean of the '+far.length+' Fit C events within the displayed redshift interval, a descriptive check against the Ωm = 0.2 reference normalized to the nearby sample. Convert a magnitude difference to distance ratio using 10 to the power Δm/5. This agrees in sign with the independent High-Z Supernova Search Team: Riess, Schmidt, Suntzeff and colleagues reported distances roughly 10–15% above the low-density Λ = 0 expectation in 1998. Perlmutter and colleagues submitted their larger sample that December and published in 1999. The full papers fitted model parameters and tested systematics; the two lines here are fixed examples. Hold on the gap. A calibration change, intergalactic dust or a change in the population could also dim a source. Which would alter its color, spectrum or the redshift dependence of the residual?'},
      {name:'What drove the change?',html:graph(3,'<div class="takeaway" data-reveal>The distances favor recent acceleration.</div><div class="caption">What supplies it?</div>'),notes:'Under the homogeneous cosmological models tested, a positive cosmological constant fits this trend. A change in the expansion rate over time has become measurable. The observations did not identify a new substance or establish the microscopic cause. Color tests constrain ordinary dust; grey dust and population evolution prompted additional tests. The orbit of the argument closes here. Ask the room to reconstruct it backwards: What had to be measured besides a spectrum? How did the first spiral supply that missing quantity? What did the radio spectrum test that neither distance diagram could? Which observation would they repeat to stress-test today’s inference? Give a silent hold before opening the end credits.'}
    ],
    credits:[
      {label:'Perlmutter and the Supernova Cosmology Project · SN 1997ap',url:'https://esahubble.org/images/opo9802h/',detail:'S. Perlmutter (Lawrence Berkeley National Laboratory) and NASA/ESA. Cerro Tololo 4 m and HST/WFPC2 exposures. Three individual crops from the published false-color composite; original arrows and inset retained. ESA/Hubble CC BY 4.0.'},
      {label:'Perlmutter et al. · 1998',url:'https://arxiv.org/abs/astro-ph/9712212',detail:'Discovery and spectroscopy of SN 1997ap at redshift 0.83. The March source becomes one point in the later survey.'},
      {label:'Phillips · 1993',url:'https://doi.org/10.1086/186970',detail:'The absolute magnitudes of Type Ia supernovae. Nearby evidence connecting decline rate and peak luminosity.'},
      {label:'Hamuy et al. · 1996',url:'https://doi.org/10.1086/118190',detail:'Calán/Tololo supernova survey. Nearby Type Ia peak luminosities, decline rate and dispersion.'},
      {label:'Riess et al. · 1998',url:'https://arxiv.org/abs/astro-ph/9805201',detail:'High-Z Supernova Search Team. Distant standardized Type Ia events, comparison with a low-density slowing universe, model fits and systematic tests.'},
      {label:'Perlmutter et al. · 1999',url:'https://arxiv.org/abs/astro-ph/9812133',detail:'Tables 1–2, columns 1, 2, 9, 10, 11. Local redraw uses 54 Fit C events and quoted magnitude errors. Each illustrative FLRW curve independently fits one additive intercept to the 16 nearby events. Curves use (Ωm, ΩΛ) = (0.2, 0) and (0.3, 0.7). Binned comparison is a teaching calculation. Data and selection flags are editable in supernova-data.js.'}
    ]
  });
})();
