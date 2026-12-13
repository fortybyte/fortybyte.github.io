// Each interpretation is a separate click after the audience has seen the evidence.
(() => {
  const moments = {
    'energy-in-the-cell': ['Negative pressure adds energy', 'to an expanding patch.'],
    'dust-clock': ['These stars are older', 'than the dust universe.'],
    'mixed-clock': ['This universe has time', 'to form Messier 4.']
  };
  window.stageLecture = function(sequence) {
    return sequence.flatMap(scene => {
      const moment=moments[scene.key];
      if(!moment)return [scene];
      const callback=scene.key==='mixed-clock'?{tex:String.raw`13.9\ {\rm Gyr}-12.7\ {\rm Gyr}\simeq1.2\ {\rm Gyr}`,draw:window.returnToCluster}:{};
      return [scene,{...scene,key:scene.key+'-reading',baseKey:scene.key,claim:moment.slice(0,2),
        title:moment[0]+' '+moment[1],draw:(svg,w,h)=>scene.draw(svg,w,h,1),...callback}];
    });
  };
  window.compositionFor = function(key) {
    if(['balance-table','balance-departure','balance-history','static-instability','static-instability-reading'].includes(key))return 'balance';
    if(['nova-template','nova-discovery','nova-residual','nova-comparison','nova-distance'].includes(key))return 'nova';
    if(['microwave-sky','cosmic-thermometer'].includes(key))return 'microwave';
    if(['comoving-cell','double-the-cell'].includes(key))return 'cell';
    if(['density-scaling','energy-in-the-cell'].includes(key))return 'fluids';
    if(['dust-age','dust-clock','mixed-clock'].includes(key))return 'ages';
    if(['m4-field','m4-film','m4-counts','m4-clock'].includes(key))return 'm4';
    if(['dust-curvature','dust-turnaround'].includes(key))return 'curvature';
    if(['dust-potential','einstein-static'].includes(key))return 'potential';
    if(['euclidean-light-path','periodic-boundary','periodic-light-path'].includes(key))return 'topology';
    if(['expansion-rate','acceleration'].includes(key))return 'rate';
    if(['normalized-power-law','matched-expansion-histories'].includes(key))return 'histories';
    return key;
  };
})();
