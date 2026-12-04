// The original LAMBDA file with all five columns is in assets/background-firas.txt.
// The projection uses the first two columns, wavenumber (cm^-1) and I_nu (MJy/sr).
(() => {
  const firas = [
    [2.27,200.723],[2.72,249.508],[3.18,293.024],[3.63,327.770],[4.08,354.081],
    [4.54,372.079],[4.99,381.493],[5.45,383.478],[5.90,378.901],[6.35,368.833],
    [6.81,354.063],[7.26,336.278],[7.71,316.076],[8.17,293.924],[8.62,271.432],
    [9.08,248.239],[9.53,225.940],[9.98,204.327],[10.44,183.262],[10.89,163.830],
    [11.34,145.750],[11.80,128.835],[12.25,113.568],[12.71,99.451],[13.16,87.036],
    [13.61,75.876],[14.07,65.766],[14.52,57.008],[14.97,49.223],[15.43,42.267],
    [15.88,36.352],[16.34,31.062],[16.79,26.580],[17.24,22.644],[17.70,19.255],
    [18.15,16.391],[18.61,13.811],[19.06,11.716],[19.51,9.921],[19.97,8.364],
    [20.42,7.087],[20.87,5.801],[21.33,4.523]
  ];
  const c = 299792458;
  const h = 6.62607015e-34;
  const k = 1.380649e-23;
  const temperature = 2.725;
  const radioFrequency = 4.08;
  function thermalAntenna(ghz) {
    const scale = h * ghz * 1e9 / k;
    return scale / Math.expm1(scale / temperature);
  }
  function antennaFromIntensity(ghz, intensity) {
    return c * c * intensity * 1e-20 / (2 * k * (ghz * 1e9) ** 2);
  }
  const points = firas.map(([waveNumber,intensity]) => {
    const ghz = waveNumber * c * 1e-7;
    return {ghz,intensity,antenna:antennaFromIntensity(ghz,intensity)};
  });
  const band = points[7]; // 5.45 inverse cm, about 163 GHz.
  const ochre = '#f1bc73', pale = '#e8e6df', muted = '#b0b1ae', grid = '#454745';
  const photo = '<img src="assets/background-holmdel.jpg" alt="The Holmdel horn reflector in 1962, a large metal horn mounted on a rotatable frame beside its receiver building.">';
  const style = `<style>
    .bg-horn,.bg-spectrum{width:100%;height:100%;box-sizing:border-box;display:grid;align-items:center;gap:clamp(16px,3.6vw,68px);padding:clamp(14px,2.8vw,54px)}
    .bg-horn{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}
    .bg-spectrum{grid-template-columns:minmax(0,2.05fr) minmax(0,0.80fr);gap:clamp(14px,2.5vw,54px)}
    .bg-horn img{width:100%;max-height:75vh;object-fit:contain;display:block}
    .bg-spectrum svg{width:100%;height:auto;max-height:82vh;display:block;overflow:visible;font-family:inherit}
    .bg-photo-date{margin-top:.45em;font-size:clamp(12px,1.15vw,20px);color:#b0b1ae}
    .bg-readout{display:flex;flex-direction:column;align-items:flex-start;gap:clamp(9px,1.2vw,20px);max-width:33em}
    .bg-small{font-size:clamp(13px,1.5vw,26px);line-height:1.35;color:#bebfb9}
    .bg-unit{color:#f1bc73;font-size:clamp(29px,4.25vw,79px);line-height:1.06;letter-spacing:-.04em}
    .bg-words{font-size:clamp(19px,2.15vw,39px);line-height:1.22;letter-spacing:-.016em;color:#e8e6df}
    .bg-budget{margin:0;width:100%;font-size:clamp(15px,1.63vw,30px);line-height:1.28;font-variant-numeric:tabular-nums}
    .bg-budget div{display:flex;align-items:baseline;gap:0.8em;justify-content:space-between;margin:0.28em 0}
    .bg-budget dt{color:#c5c6c1}.bg-budget dd{margin:0;white-space:nowrap;color:#e8e6df}
    .bg-budget div:last-child{border-top:1px solid #72736e;margin-top:0.4em;padding-top:0.4em}
    .bg-budget div:last-child dd{color:#f1bc73}
    @media(max-aspect-ratio:1/1){.bg-horn,.bg-spectrum{grid-template-columns:1fr;align-content:center;gap:22px;padding:6px}.bg-horn img{max-height:47svh}.bg-readout{width:100%;max-width:36em;margin:0 auto}.bg-spectrum svg{max-height:48svh}.bg-words{font-size:clamp(20px,5.5vw,32px)}.bg-small{font-size:clamp(15px,4vw,24px)}.bg-budget{font-size:clamp(16px,4.3vw,26px)}}

    .bg-spectrum{position:relative;align-content:center;grid-template-rows:minmax(0,1fr);padding:0;gap:3vw}
    .bg-spectrum .bg-readout{height:100%;justify-content:center}
    .bg-spectral-figure{width:100%;position:relative;align-self:center}
    .bg-spectral-figure svg{margin:auto}
    .bg-spectral-prompt{position:absolute;top:66%;left:11%;right:5%;display:grid;gap:.55em}
    .bg-paired-values{display:grid;gap:clamp(13px,2.4vh,34px)}
    .bg-paired-values .bg-unit{font-size:clamp(23px,3.1vw,52px)}
    .bg-paired-values .bg-unit span{font-size:.57em;white-space:nowrap}
    @media(max-aspect-ratio:1/1){
      .bg-spectrum{align-content:center;grid-template-rows:auto 108px;grid-template-columns:1fr;gap:10px}
      .bg-spectrum .bg-readout{height:108px;justify-content:flex-start;padding:0 12px}
      .bg-spectrum svg{max-height:none}
      .bg-spectrum svg text{font-size:25px;paint-order:stroke;stroke:#111;stroke-width:3px;stroke-linejoin:round}
      .bg-paired-values{grid-template-columns:auto auto;align-items:center;gap:12px}
      .bg-paired-values .bg-unit{font-size:clamp(24px,6.5vw,35px)}
      .bg-spectral-prompt .bg-words{font-size:clamp(18px,4.8vw,27px)}
      .bg-spectral-prompt .bg-small{font-size:clamp(13px,3.5vw,21px)}
    }
  </style>`;
  const small = t => '<div class="bg-small">'+t+'</div>';
  const words = t => '<div class="bg-words">'+t+'</div>';
  const value = t => '<div class="bg-unit">'+t+'</div>';
  function horn(content) {
    return style+'<div class="bg-horn"><figure>'+photo+'<figcaption class="bg-photo-date">Holmdel horn · photographed in 1962</figcaption></figure><div class="bg-readout">'+content+'</div></div>';
  }
  function budget(resolved) {
    const rows = [
      ['Pointed overhead','6.7 K'],['Atmosphere','−2.3 K'],['Antenna &amp; ground','−0.9 K'],
      ['Unexplained',resolved ? '3.5 ± 1.0 K' : '?']
    ];
    return '<dl class="bg-budget">'+rows.map(([name,reading])=>'<div><dt>'+name+'</dt><dd>'+reading+'</dd></div>').join('')+'</dl>';
  }
  function text(x,y,s,anchor='start',color=muted,size=21) {
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}">${s}</text>`;
  }
  function line(x1,y1,x2,y2,color,width=1,dash='') {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
  }
  function dot(x,y,r,fill,stroke='none') {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  }
  // Both panels use the same fixed frequency coordinate. The second row is
  // reserved from the outset so revealing intensity cannot move a radio mark.
  const left=68, right=642, low=3, high=700;
  const frequencyX = ghz => left+(right-left)*Math.log(ghz/low)/Math.log(high/low);
  function panel(intensity,step) {
    const top=intensity ? 302 : 38, bottom=intensity ? 450 : 186;
    const y=v=>bottom-(bottom-top)*v/(intensity ? 440 : 5);
    let svg = text(left,top-15,intensity ? 'Sky intensity (MJy/sr)' : 'Radio brightness temperature (K)','start',pale,24);
    for (const tick of intensity ? [0,200,400] : [0,2,4]) {
      svg += line(left,y(tick),right,y(tick),grid)+text(left-10,y(tick)+7,tick,'end');
    }
    for (const freq of [4,10,30,100,300,700]) {
      svg += line(frequencyX(freq),bottom,frequencyX(freq),bottom+5,muted)+text(frequencyX(freq),bottom+27,freq,'middle');
    }
    svg += text(right,bottom+55,'Frequency (GHz, log scale)','end',pale,21);
    if (!intensity) {
      const obsX=frequencyX(radioFrequency);
      svg += line(obsX,y(2.5),obsX,y(4.5),ochre,2.5);
      svg += line(obsX-7,y(2.5),obsX+7,y(2.5),ochre,2.5)+line(obsX-7,y(4.5),obsX+7,y(4.5),ochre,2.5);
      svg += dot(obsX,y(3.5),5.5,ochre)+text(obsX+16,y(3.5)-8,'Holmdel','start',ochre,22);
    }
    if(step>=1) {
      let d='';
      for(let i=0;i<=200;i++) {
        const ghz=low*Math.pow(high/low,i/200);
        const ta=thermalAntenna(ghz);
        const v=intensity ? ta/antennaFromIntensity(ghz,1) : ta;
        d+=(i?'L':'M')+frequencyX(ghz).toFixed(2)+' '+y(v).toFixed(2)+' ';
      }
      svg += '<path d="'+d+'" stroke="'+ochre+'" fill="none" stroke-width="2.7"/>';
      if(!intensity) {
        const flatY=y(thermalAntenna(radioFrequency));
        svg += line(frequencyX(radioFrequency),flatY,right,flatY,pale,2.2,'8 7')+text(right-4,flatY-12,'Flat extrapolation','end',pale,22);
        svg += text(frequencyX(22),y(thermalAntenna(22))+36,'Thermal sky','middle',ochre,22);
      }
    }
    if(step>=2) {
      const dots=points.map(row=>dot(frequencyX(row.ghz),y(intensity ? row.intensity : row.antenna),3.3,pale)).join('');
      svg += '<g class="bg-firas-points"'+(intensity?'':' data-reveal')+'>'+dots+'</g>';
    }
    if(step>=3) {
      const bx=frequencyX(band.ghz), by=y(intensity ? band.intensity : band.antenna);
      svg += '<g class="bg-channel"'+(intensity?'':' data-reveal')+'>'+dot(bx,by,9,'none',ochre)+'</g>';
      if(!intensity) svg += line(bx+5,by-7,bx+21,by-26,ochre,1.5)+text(bx+25,by-30,'163 GHz','start',ochre,21);
    }
    return svg;
  }
  function spectrum(step) {
    const bx=frequencyX(band.ghz);
    const guide=step>=4 ? '<g opacity=".62" data-reveal>'+line(bx,186-148*band.antenna/5+10,bx,450-148*band.intensity/440-10,ochre,2,'3 6')+'</g>' : '';
    const desc=[
      'One Holmdel radio measurement, 3.5 plus or minus 1 kelvin at 4.08 GHz.',
      'A level radio-temperature extrapolation and a thermal prediction cross the same measured uncertainty range and separate at higher frequency.',
      'White dots show 43 sky measurements alongside the two candidate curves.',
      'At 163 GHz the ring marks the FIRAS radio brightness temperature.',
      'A vertical guide connects the same channel on two fixed panels. The upper panel retains radio brightness temperature. The lower panel shows intensity.'
    ];
    return '<svg viewBox="0 0 678 519" role="img" aria-label="'+desc[Math.min(step,4)]+'"><g class="bg-radio-panel">'+panel(false,step)+'</g>'+guide+(step>=4 ? '<g class="bg-intensity-panel" data-reveal>'+panel(true,step)+'</g>' : '')+'</svg>';
  }
  function chart(step,prompt,readout='') {
    return style+'<div class="bg-spectrum"><figure class="bg-spectral-figure">'+spectrum(step)+'<div class="bg-spectral-prompt">'+prompt+'</div></figure><div class="bg-readout">'+readout+'</div></div>';
  }
  function readings(both) {
    return small('163 GHz channel')+'<div class="bg-paired-values">'+value('0.47 <span>K</span>')+'<div style="visibility:'+(both ? 'visible' : 'hidden')+'">'+value('383.5 <span>MJy/sr</span>')+'</div></div>';
  }
  registerEpisode({
    name:'Heat left in the sky',
    frames:[
      {
        name:'What is entering this horn?',
        html:horn(small('Holmdel · measurements in 1964–65')+value('6.7 K')+words('Radio noise looking straight up')+small('One channel at 4.08 GHz')),
        notes:'Give the room a look at the horn. The satellite-communications instrument was already here. Penzias and Wilson calibrated it by switching to a cold reference load. They measured the total effective antenna temperature at the zenith. This number expresses received radio power in temperature units. Where could that power come from if the sky itself supplied very little? Invite the atmosphere, warm metal and the ground. Ask what should change when the horn tilts through more air.'
      },
      {
        name:'Account for the local noise',
        html:horn(small('Holmdel · 4.08 GHz')+budget(false)),
        notes:'Keep the horn and the measured total in place. The change with elevation gave the atmosphere’s contribution at the zenith. Engineering measurements bounded antenna losses and radiation leaking in from the ground. In the discovery paper the combined allowance was 0.9 K. Let someone do the subtraction aloud. If air or a warm seam explains the rest, what should depend on direction, season or a repair?'
      },
      {
        name:'A surplus that persisted',
        html:horn(small('Holmdel · 4.08 GHz')+budget(true)+small('The excess persisted across directions and seasons.')),
        notes:'The residual is 3.5 ± 1.0 K. Taping seams left the reading unchanged. Penzias and Wilson reported no measurable polarization or seasonal variation from July 1964 to April 1965 and isotropy within the limits of their observations. These are stronger grounds for a sky signal than subtraction alone. Hold at the gold number. Could a radio observation at one frequency establish where the signal came from?'
      },
      {
        name:'One radio channel becomes a point',
        html:chart(0,small('Penzias &amp; Wilson · 1965')+value('3.5 ± 1.0 K')),
        notes:'The gold number from the horn is now the vertical point and its uncertainty. Frequency increases to the right. Hold. In 1948, building on Gamow’s early-universe work, Ralph Alpher and Robert Herman estimated a present residual radiation temperature of order 5 K. The Princeton group independently pursued a hot-phase relic. Dicke, Peebles, Roll and Wilkinson proposed that interpretation in the companion 1965 letter. They even considered a hot phase following an earlier contraction. The two letters answered different questions. Which frequencies would make a thermal origin harder to imitate?'
      },
      {
        name:'Choose a frequency where the predictions part',
        html:chart(1,words('Where would a second receiver help most?')),
        notes:'These are two illustrative possibilities constrained by the one radio datum. The dashed line continues the same radio brightness temperature. It is a test extrapolation, not a published steady-state prediction. The solid line is the Planck spectrum of a 2.725 K sky, shown retrospectively using the later normalization. Radio brightness temperature is power expressed on a low-frequency scale. Even a blackbody at a single physical temperature gives a falling radio brightness temperature at high frequency. Both curves give 2.63 K at 4.08 GHz, inside the gold error bar. Ask where to look and whether the radio thermometer there should still read about 2.6 K. Roll and Wilkinson’s independent follow-up at 3.2 cm was published in 1966. The widest separation in this sketch lies at much higher frequency.'
      },
      {
        name:'Inspect the FIRAS measurements',
        html:chart(2,small('White points · COBE / FIRAS')),
        notes:'Give the white points an entire advance. Invite the audience to point to the curve they follow and to name a frequency where the predictions separate. Hold until someone answers. The 43 points are the released sky-average spectrum after instrumental calibration and Galactic foreground modeling. Their uncertainties are smaller than the plotting symbols here. Mather and colleagues reported a preliminary spectrum in 1990. These points use the later full-data analysis of Fixsen and colleagues, with the LAMBDA release normalization.'
      },
      {
        name:'Read one FIRAS channel',
        html:chart(3,'',readings(false)),
        notes:'The ring now picks out one of the dots the audience has already inspected. At 163 GHz the measured brightness is equivalent to 0.47 K on the radio scale. The flat extrapolation gives 2.63 K. Is this truly a colder part of the sky, or a different unit for the power received? Keep your finger on the ring.'
      },
      {
        name:'Connect the two readings of one channel',
        html:chart(4,'',readings(true)),
        notes:'The radio plot stays exactly where it was. Trace the dotted guide from its ring down to the same frequency in the native intensity plot. The 0.47 K reading is 383.478 MJy/sr, close to the peak in power per unit frequency and solid angle. Each pair of marks comes from the same measurement. At each frequency, multiplying radio brightness temperature by 2kν²/c² gives intensity in SI units. Give both fixed plots a full pause. Invite a listener to follow the thermal curve on either side of the ring before naming the physical inference.'
      },
      {
        name:'One thermal shape across the sky',
        html:chart(4,'',words('One thermal spectrum fits the sky.')+small('Blackbody temperature · 2.725 K')),
        notes:'The smooth curve has one physical temperature, 2.725 K. All 43 measurements follow both sides of it. The published archive combines the 2.725 K blackbody with measured residuals. Agreement with the thermal shape comes from the measured differential spectrum. The points and the curve coincide to this plotting precision. The simple steady-state picture had no primordial thermal bath. A near-perfect thermal spectrum across the sky was a strong positive prediction of a hotter past. It could not establish a first instant.'
      },
      {
        name:'Heat remembers a stage, not every rate',
        html:chart(4,'',words('A hot past. How did expansion change on the way here?')),
        notes:'Let the thermal shape remain. Stretching photons cools an initially thermal radiation field while preserving its Planck shape. Different expansion histories can stretch wavelengths by the same total factor. This spectrum by itself gives no record of the expansion rate at each time along the journey. Return to the distance and redshift pair. If we could measure it far beyond the nearby galaxies, what would the departure from their straight line tell us? Hand over to the supernova image.'
      }
    ],
    credits:[
      {label:'Holmdel horn photograph',url:'https://commons.wikimedia.org/wiki/File:Horn_Antenna-in_Holmdel,_New_Jersey.jpeg',detail:'NASA Headquarters, June 1962, GPN-2003-00013 (62-Tels-20). Public-domain NASA photograph, shown uncropped. Photographer’s date precedes the radio measurement.'},
      {label:'Alpher & Herman · 1948',url:'https://doi.org/10.1038/162774b0',detail:'Evolution of the Universe, Nature 162, 774–775. Present relic temperature estimate from early hot-universe calculations building on Gamow.'},
      {label:'Penzias & Wilson · 1965',url:'https://doi.org/10.1086/148307',detail:'A Measurement of Excess Antenna Temperature at 4080 Mc/s, ApJ 142, 419–421. The zenith budget and quoted uncertainty come from page 420.'},
      {label:'Dicke, Peebles, Roll & Wilkinson · 1965',url:'https://doi.org/10.1086/148306',detail:'Cosmic Black-Body Radiation, ApJ 142, 414–419. Companion theoretical interpretation and Princeton observational program.'},
      {label:'Roll & Wilkinson · 1966',url:'https://doi.org/10.1103/PhysRevLett.16.405',detail:'Independent Princeton measurement at 3.2 cm, Physical Review Letters 16, 405.'},
      {label:'Mather et al. · 1990',url:'https://articles.adsabs.harvard.edu/pdf/1990ApJ...354L..37M',detail:'First COBE/FIRAS spectral results, ApJ 354, L37–L40. Later full-data analysis supplies the projected spectrum.'},
      {label:'Fixsen et al. · COBE/FIRAS',url:'https://lambda.gsfc.nasa.gov/product/cobe/firas_monopole_spect.html',detail:'NASA LAMBDA public data v1, from Fixsen et al. (1996), Table 4. Release combines measured residuals with a 2.725 K blackbody. All 43 released bins redrawn locally. Wavenumber converted to GHz, intensity to Rayleigh–Jeans brightness temperature using c²Iν/(2kν²). The dashed, constant-brightness-temperature comparison is constructed for this lecture.'}
    ]
  });
})();
