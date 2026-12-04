/* The raster images are crops of the printed figures. The viewer annotations
   use the intrinsic pixel coordinates so they stay registered at any size. */
function leavittFigure(complete) {
  const observation = complete
    ? '<circle cx="596" cy="258" r="16" fill="none" stroke="#a94e0b" stroke-width="5"/>'
    : '<rect x="512" y="94" width="313" height="750" fill="white"/>' +
      '<path d="M596 96 V843" stroke="#a94e0b" stroke-width="3" stroke-dasharray="10 9"/>';
  const reading = complete
    ? 'Original figure showing the measured upper and lower sequences, including all three long-period stars. A ring identifies the peak of HV 823.'
    : 'Original figure with the three longest periods and right-hand portions of the fitted lines covered. A dashed guide marks the 32-day prediction.';
  return `<figure style="margin:0;width:100%;text-align:center">
    <svg role="img" aria-label="${reading}" viewBox="0 0 920 940"
      style="display:block;width:100%;max-height:66vh">
      <image href="assets/distance-leavitt-plot.png" width="920" height="940"/>
      ${observation}
    </svg>
    <figcaption class="caption" style="margin:.4em auto 0">
      Horizontal · log₁₀(period in days)<br>
      Upper points · brightest phase &nbsp; | &nbsp; Lower points · faintest
    </figcaption>
  </figure>`;
}

function shapleyFigure(reveal) {
  if (!reveal) {
    return `<figure style="margin:0;width:100%;text-align:center">
      <img src="assets/distance-shapley-longitude.jpg" width="1148" height="700"
        style="width:100%;height:auto;max-height:66vh;object-fit:contain"
        alt="Shapley’s Figure 3. Counts of known globular clusters peak near 325 degrees in his historical Galactic longitude system.">
      <figcaption class="caption" style="margin:.4em auto 0">Direction from the Sun · historical Galactic longitude</figcaption>
    </figure>`;
  }
  return `<figure style="margin:0;width:100%;text-align:center">
    <svg role="img" aria-label="Shapley’s Figure 4. Each point is a cluster. The Sun is the cross at zero height and zero projected distance. Most clusters lie to its right, toward the longitude of the peak."
      viewBox="0 0 1332 1020" style="display:block;width:100%;max-height:66vh">
      <image href="assets/distance-shapley-projection.jpg" width="1332" height="1020"/>
      <g fill="none" stroke="#97400e" stroke-width="5">
        <circle cx="397" cy="577" r="22"/>
        <path d="M379 562 L334 494 H270"/>
      </g>
      <text x="261" y="503" text-anchor="end" font-family="Fira,sans-serif" font-size="38" font-weight="600" fill="#81320a">Sun</text>
    </svg>
    <figcaption class="caption" style="margin:.4em auto 0">
      Height above the Galactic plane ↑ &nbsp; | &nbsp; Toward 325° →<br>
      Each large square spans 10,000 parsecs.
    </figcaption>
  </figure>`;
}
