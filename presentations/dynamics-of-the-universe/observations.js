(() => {
  const R=String.raw;
  function add(svg,tag,attrs,text){
    const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));
    if(text)n.textContent=text;
    svg.append(n);return n;
  }
  function picture(s,href,x,y,w,h,fit='xMidYMid meet'){return add(s,'image',{href:'media/'+href,x,y,width:w,height:h,preserveAspectRatio:fit});}
  function caption(s,x,y,text,size=19){return add(s,'text',{x,y,fill:'#eeeae0','font-size':size,'text-anchor':'middle'},text);}
  function microwave(s,w,h){
    picture(s,'wmap-nine-year-sky.webp',0,10,w,h-57);
    caption(s,w/2,h-12,'WMAP  ·  microwave temperature fluctuations',w<540?14:20);
  }
  function nova(s,w,h,stage){
    const side=Math.min(w,h-56),x=(w-side)/2,y=(h-side-46)/2;
    const names=['uds10wil-host.jpg','uds10wil-discovery.jpg','uds10wil-difference.jpg'];
    picture(s,names[stage],x,y,side,side);
    const labels=['Host after fading  ·  2 Dec 2011','Discovery exposure  ·  30 Dec 2010','Host subtracted  ·  SN UDS10Wil'];
    caption(s,w/2,y+side+29,labels[stage],w<550?16:22);
  }
  window.returnToCluster=(svg,w,h)=>picture(svg,'m4-zoom-marked.jpg',0,0,w,h);
  window.radiationFieldScenes=[
    {key:'microwave-sky',title:'What happened to the photons?',full:true,still:true,notes:'Give the audience time to read this entire measured sky. WMAP’s nine-year temperature-anisotropy map uses Galactic coordinates. Its false colors represent tiny directional temperature differences after foreground cleaning. Today’s mean CMB temperature, measured from the spectrum, is about 2.725 K. Red and blue pixels are not earlier and later snapshots. Ask what temperature the same expansion law predicts when scale lengths were about half their present size.',draw:microwave},
    {key:'cosmic-thermometer',title:'Use a molecular cloud as a thermometer',tex:R`\begin{gathered}T(z)=T_0(1+z),\quad z=0.89\\ T_{\rm predicted}=5.14\ {\rm K}\\ T_{\rm measured}=5.08\pm0.10\ {\rm K}\end{gathered}`,claim:['A distant cloud records','a warmer microwave sky.'],notes:'Use photon redshift with an adiabatically expanding blackbody spectrum. Each photon wavelength scales as a, so its temperature scale varies inversely with a. This is a different observation from the map. At the absorber toward PKS 1830−211, z approximately 0.89, Muller et al. predict 5.14 K and infer 5.08 ± 0.10 K (68% confidence) by modeling the molecular excitation measured in multiple absorption lines. Collisional excitation and foreground conditions enter that inference. The WMAP map locates the present-day phenomenon; the independent molecular measurement tests the predicted mean at another epoch.',draw:microwave}
  ];
  window.supernovaScenes=[
    {key:'nova-template',title:'Can the same expansion history predict a distance?',full:true,still:true,notes:'Hold on this patch of Hubble infrared sky. Fix the central pair in your eye. This is the later SN-free host template, not a pre-explosion image. We show it first to establish the field, then go back to the earlier discovery epoch. Both panels use HST/WFC3 IR F125W and F160W. The galaxy is at redshift 1.914.',draw:(s,w,h)=>nova(s,w,h,0)},
    {key:'nova-discovery',title:'Find the transient',full:true,still:true,notes:'Same registered coordinates, earlier exposure. Look just left of center for extra light blended with the host. Use the arrow keys to blink between exposures. Ask which pixels you would measure after subtracting the host galaxy.',draw:(s,w,h)=>nova(s,w,h,1)},
    {key:'nova-residual',title:'Isolate the supernova',full:true,still:true,notes:'This is the published difference image. The central point is the transient. Jones et al. classified SN UDS10Wil as Type Ia using light curve and spectrum together. This subtraction supplies a place to measure its flux. It cannot establish acceleration on its own.',draw:(s,w,h)=>nova(s,w,h,2)},
    {key:'nova-distance',title:'Turn a supernova into a distance test',tex:R`\begin{gathered}d_L(z)=(1+z)c\!\int_0^z\!\frac{\mathrm dz'}{H(z')}\\z_{\rm host}=1.914\end{gathered}`,claim:['A supernova tests the distance','that expansion predicts.'],notes:'A flat model predicts a luminosity distance by integrating its expansion history. A calibrated light curve gives an independent distance estimate. For this event Jones et al. report a shape- and color-corrected SALT2 magnitude of 26.15 ± 0.39 compared with 26.46 from their reference model (H₀=71.6, Ωm=0.27, ΩΛ=0.73). The reference values here differ from the next age example. Redshift came from host spectroscopy. One event contributes to a population test. Now return to the independent clock in Messier 4.',draw:(s,w,h)=>nova(s,w,h,2)}
  ];
})();
