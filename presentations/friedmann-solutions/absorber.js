// Figure 4, new Keck HIRES data, Ly6 panel. The image preserves the measured
// spectrum, fitted profile, component ticks and residuals in the published panel.
const absorberSourceLabel = 'Keck/HIRES · Q1243+307 · absorber at z = 2.52564';

function absorberFigure(reveal = 1) {
  return `<figure class="absorber">
    <svg viewBox="0 0 465 257" style="width:100%;height:auto;display:block;font-family:Fira,sans-serif" class="spectrum-panel" role="img"
      aria-label="Keck spectrum of the Ly6 line toward Q1243+307. Neutral deuterium makes a shallow dip about 82 kilometres per second to the blue of the main neutral hydrogen absorption. The measured spectrum is black and the fit is red.">
      <rect width="465" height="257" rx="3" fill="#fff"/>
      <g font-size="17" text-anchor="middle">
        <g class="isotope-label" opacity="${reveal}"><text x="180" y="26" fill="#126536">Deuterium</text><path d="M180 32v11" stroke="#525252"/></g>
        <text x="264" y="26" fill="#a13125">Hydrogen</text>
        <path d="M264 32v11" stroke="#525252" fill="none"/>
        <g fill="#272522">
          <text x="45" y="88" text-anchor="end">1.0</text>
          <text x="45" y="123" text-anchor="end">0.5</text>
          <text x="45" y="158" text-anchor="end">0</text>
          <text transform="translate(15 120) rotate(-90)" font-size="14">Relative flux</text>
          <text x="101" y="217">−150</text>
          <text x="153" y="217">−100</text>
          <text x="204" y="217">−50</text>
          <text x="256" y="217">0</text>
          <text x="307" y="217">50</text>
          <text x="359" y="217">100</text>
          <text x="410" y="217">150</text>
          <text x="255" y="244">Velocity relative to the absorber (km/s)</text>
        </g>
      </g>
    </svg>
    <img class="trace-image" src="media/q1243-ly6-hires.png" alt="Published Keck Ly6 flux, fitted line profile and residuals for Q1243+307.">
  </figure>`;
}


const absorberCredit = 'Keck/HIRES spectrum toward Q1243+307. Cooke, Pettini &amp; Steidel (2018), <i>ApJ</i> 855, 102, Fig. 4, left Ly6 panel. Cropped with enlarged axes and isotope labels. © 2018 The American Astronomical Society. <a target="_blank" rel="noopener" href="https://doi.org/10.3847/1538-4357/aaab53">Paper and figure</a> · <a target="_blank" rel="noopener" href="https://journals.aas.org/article-charges-and-copyright/#reproduction-of-copyrighted-materials">AAS noncommercial classroom copying terms</a>.';
