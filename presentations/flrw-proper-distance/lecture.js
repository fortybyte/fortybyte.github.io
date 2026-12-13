'use strict';
const tex=String.raw;
function eq(latex,style=''){return `<div class="math ${style}" data-tex="${latex.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"></div>`;}
const stack=(...parts)=>`<div class="stack">${parts.join('')}</div>`;
const eqs=(...parts)=>`<div class="eqs">${parts.join('')}</div>`;
const split=(a,b)=>`<div class="grid">${a}${b}</div>`;
const radial=tex`ds^2=-c^2dt^2+a^2(t)\,d\chi^2`;
const distance=tex`D_{\rm p}(t)=a(t)\,\chi_{\rm g}`;
const curve=tex`d\chi=\frac{dr}{\sqrt{1-Kr^2}}`;
const tracked=(mode,content)=>`<div class="tracked grid"><div id="world" data-mode="${mode}"></div><div class="evidence">${content}</div></div>`;
const scenes=[];
function add(group,title,body){scenes.push({group,title,body});}
add('opening','The Friedmann equations',()=>split(expansionHistory(false),eqs(eq(tex`H^2\equiv\left(\frac{\dot a}{a}\right)^2=\frac{8\pi G}{3}\rho-\frac{Kc^2}{a^2}+\frac{\Lambda c^2}{3}`,'small'),eq(tex`\frac{\ddot a}{a}=-\frac{4\pi G}{3}\!\left(\rho+\frac{3p}{c^2}\right)+\frac{\Lambda c^2}{3}`,'small'))));
add('dust','A solvable expansion history',()=>split(expansionHistory(true),eqs(eq(tex`K=0,\quad p=0,\quad \Lambda=0`,'small'),eq(tex`\rho(a)=\rho_0\,a^{-3}`),eq(tex`H(a)=H_0\,a^{-3/2}`),eq(tex`a(t_0)=1,\quad H_0=H(t_0)`,'small'))));
add('metric','The FLRW line element',()=>tracked('origin',eqs(eq(tex`ds^2=-c^2dt^2+a^2(t)\!\left[\frac{dr^2}{1-Kr^2}+r^2d\Omega^2\right]`,'small'),eq(tex`d\Omega^2=d\theta^2+\sin^2\!\theta\,d\phi^2`,'small'))));
add('metric','A radial coordinate that counts intervals',()=>tracked('frame',eqs(eq(tex`d\Omega=0,\qquad ${curve}`,'small'),eq(radial))));
add('slice','A distance needs a time',()=>tracked('local-ruler',stack(localInterval(false),eqs(eq(tex`dt_{\rm loc}=0`),eq(tex`ds^2=dx_{\rm loc}^{\,2}>0`,'answer')))));
add('slice','The length of one radial step',()=>tracked('cell',eqs(eq(radial,'small'),eq(tex`dt=0\;\Longrightarrow\; d\ell^2=a^2(t)\,d\chi^2`,'small'),eq(tex`d\ell=a(t_0)\,d\chi`))));
add('slice','Add the rulers',()=>tracked('sum',stack(eq(tex`D_{\rm p}(t)=\int_0^{\chi_{\rm g}} a(t)\,d\chi`),eq(distance,'answer completed-ruler'),eq(tex`\chi_{\rm g}=\int_0^{r_{\rm g}}\frac{dr}{\sqrt{1-Kr^2}}`,'small'))));
add('rulers','Compare two epochs',()=>tracked('ruler',stack(`<div class="wide"><div id="motion"></div><label class="control">Scale factor <input id="epoch" type="range" min=".25" max="1" step=".01" value="1" aria-label="Scale factor"><output id="aRead">1.00</output></label></div>`,eq(tex`\frac{D_{\rm p}(t)}{D_{\rm p}(t_0)}=\frac{a(t)}{a(t_0)}=a(t)`,'small'))));
add('rate','Differentiate at fixed comoving position',()=>tracked('rate',stack(`<div id="motion"></div>`,eqs(eq(distance),eq(tex`\frac{dD_{\rm p}}{dt}=\dot a\,\chi_{\rm g}=\frac{\dot a}{a}\,D_{\rm p}`),eq(tex`\dot D_{\rm p}=H(t)D_{\rm p}`,'hero answer')))));
add('light','A photon connects different times',()=>tracked('local-light',stack(localInterval(true),eqs(eq(tex`ds^2=-c^2dt_{\rm loc}^2+dx_{\rm loc}^2`,'small'),eq(tex`|dx_{\rm loc}|=c\,dt_{\rm loc}`),eq(tex`ds^2=0`,'hero cool')))));
add('light','The incoming path',()=>tracked('trace',eqs(eq(tex`0=-c^2dt^2+a^2(t)\,d\chi^2`,'small'),eq(tex`\frac{d\chi}{dt}=-\frac{c}{a(t)}`),eq(tex`\int_{\chi_{\rm g}}^0 d\chi=-\int_{t_{\rm e}}^{t_0}\frac{c\,dt}{a(t)}`,'small'),eq(tex`\chi_{\rm g}=\int_{t_{\rm e}}^{t_0}\frac{c\,dt}{a(t)}`))));
add('redshift','Redshift supplies the emission scale factor',()=>tracked('bounds',eqs(eq(tex`1+z\equiv\frac{\lambda_{\rm obs}}{\lambda_{\rm em}}=\frac{a(t_0)}{a(t_{\rm e})}`),eq(tex`a(t_0)=1,\quad z=3\quad\Longrightarrow\quad a_{\rm e}=\tfrac14`,'answer'))));
add('redshift','Change the integration variable',()=>tracked('redshift-flight',eqs(eq(tex`1+z=\frac{1}{a(t)}`),eq(tex`\frac{dz}{dt}=-\frac{\dot a}{a^2}=-\frac{H}{a}`),eq(tex`\frac{dt}{a}=-\frac{dz}{H(z)}`,'answer'))));
add('redshift','The distance inferred from a redshift',()=>tracked('swap-bounds',eqs(eq(tex`\chi_{\rm g}=-c\int_3^0\frac{dz'}{H(z')}`,'small ordered-bounds'),eq(tex`\phantom{\chi_{\rm g}}=c\int_0^3\frac{dz'}{H(z')}`,'small swapped-bounds'),eq(tex`D_{\rm p}(t_0)=\chi_{\rm g}`),eq(tex`D_{\rm p}(t_{\rm e})=\frac{\chi_{\rm g}}{1+z}`,'answer'))));
add('example','Return to the matter-only universe',()=>tracked('result',eqs(eq(tex`H(z)=H_0(1+z)^{3/2}`,'small'),eq(tex`D_{\rm p}(t_0)=\frac{c}{H_0}\int_0^3\frac{dz'}{(1+z')^{3/2}}`,'small'),eq(tex`\int u^{-3/2}\,du=-2u^{-1/2}+C`,'small'))));
add('example','Evaluate the integral',()=>tracked('result',eqs(eq(tex`D_{\rm p}(t_0)=\frac{c}{H_0}\left[\frac{-2}{\sqrt{1+z'}}\right]_0^3`),eq(tex`D_{\rm p}(t_0)=\frac{2c}{H_0}\left(1-\tfrac12\right)=\frac{c}{H_0}`,'answer'))));
add('result','One galaxy at redshift three',()=>tracked('result',stack(rulers(1/4,299792.458/70/1000),eq(tex`D_{\rm p}(t_0)=\frac{c}{H_0}\approx 4.28\ {\rm Gpc}`,'small'),eq(tex`D_{\rm p}(t_{\rm e})=\frac{c}{4H_0}\approx 1.07\ {\rm Gpc}`,'small answer'),eq(tex`H_0=70\;{\rm km\,s^{-1}\,Mpc^{-1}}`,'small'))));
add('refs','Sources and conventions',()=>`<div class="references"><div><a href="https://www.damtp.cam.ac.uk/user/tong/cosmo/cosmohtml/S1.html" target="_blank" rel="noopener">David Tong · Cosmology, chapter 1</a><p>§§1.1–1.3</p></div><div><a href="https://ned.ipac.caltech.edu/level5/Hogg/Hogg4.html" target="_blank" rel="noopener">David W. Hogg · Distance measures in cosmology, §4</a><p>Equation (14)</p></div><div><a href="https://commons.wikimedia.org/wiki/File:Friedmann_universes.svg" target="_blank" rel="noopener">BenRG · Friedmann universes</a><p>Public domain · matter-only curve highlighted on second view.</p></div><div><a href="https://commons.wikimedia.org/wiki/File:Simple_light_cone_diagram.svg" target="_blank" rel="noopener">Prokaryotic Caspase Homolog · Simple light cone diagram</a><p>Path and triangle overlays · <a class="license" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> (adaptations under the same license).</p></div><p>Worldlines, rulers and light path calculated for flat dust, z = 3 and H₀ = 70 km s⁻¹ Mpc⁻¹.</p></div>`);

/* Teaching review, held off projection. Reviewers saw the rendered slides before
   advancing. The fixed-time reader inferred a spatial integral and requested t0
   on the local ruler. The connections and timing readers inferred one quarter
   and suggested holding after the question about the same two galaxies. A
   separate technical reader checked the dust light ray, the z=3 distances and
   the low-z limit. A fresh reader transferred the result to 6 Gpc at z=2,
   obtaining 2 Gpc by keeping the comoving endpoints fixed. Their normalization
   question prompted the explicit a(t0)=1 on the redshift slide. */
