const shared = `
const vec2 size=vec2(4000.,2600.);
const vec2 center=size*.5;
const float anchor=.39, zoom=1.026, focal=3330.;
uniform sampler2D paint, cut, fill, depthField;
uniform vec2 eye, neck, gaze;
uniform float t, wind, shut, attention, lod;
float sq(float x) {return x*x;}
float bell(float x) {return exp(-x*x);}
float negateStep(float l,float r,float x) {return 1.-smoothstep(l,r,x);}
vec3 art(vec2 p){
  return textureLod(paint,p/size,max(0.,lod+log2(float(textureSize(paint,0).x)/size.x))).rgb;
}
vec3 matte(vec2 p){
  return textureLod(cut,p/size,lod).rgb;
}
vec3 under(vec2 p){
  return textureLod(fill,p/size,max(0.,lod-1.322)).rgb;
}
vec3 coast(vec2 p){
  vec3 m=matte(p);
  vec3 rgb=art(p);
  if(m.b<.001)return rgb;
  vec3 covered=under(p);
  vec2 seed=vec2(0.);
  if(p.x<700.) seed=vec2(665.,-14.);
  else if(p.x<2650.) seed=vec2(p.x<2040.?-728.:731.,37.);
  else seed=vec2(-749.,27.);
  vec2 uv=(p+seed)/size;
  float mip=max(0.,lod+log2(float(textureSize(paint,0).x)/size.x));
  float depth=max(0.,5.4+log2(float(textureSize(paint,0).x)/size.x));
  vec3 detail=textureLod(paint,uv,mip).rgb-textureLod(paint,uv,depth).rgb;
  detail=clamp(detail,vec3(-.132),vec3(.132));
  float relief=negateStep(2120.,2203.,p.y)*smoothstep(.08,.48,covered.b);
  covered+=detail*(.42+.26*covered.r)*relief;
  return mix(rgb,covered,m.b);
}
`;

const sea = `
float seaGlint(vec2 q, float t, float lane) {
  float cell = q.x / 173.0 + lane * 8.29;
  float n = floor(cell);
  float h = fract(sin(25.17*n + lane*91.7) * 382.561);
  float life = fract(h + t*(0.19 + 0.12*fract(11.3*h)));
  float flash = smoothstep(0.03,0.17,life) * (1.0-smoothstep(0.17,0.42,life));
  float x = q.x - 173.0*(n - lane*8.29 + 0.28 + 0.45*fract(7.8*h));
  x += (life-0.19)*96.0;
  float v = q.y + 2.1*sin(q.x*0.028 - 1.9*t + lane*7.0);
  v += 0.40*sin(q.x*0.45 + t*2.7) + 0.36*sin(x*0.27 - t);
  vec2 b = vec2(x/(8.0+17.0*h), (v+0.019*x)/1.62);
  float edge = smoothstep(0.0,0.11,min(fract(cell),1.0-fract(cell)));
  float stroke = 1.0-smoothstep(0.11,1.32,dot(b,b) + 0.21*sin(q.x*0.19+t*1.56));
  return edge*flash*(0.85*stroke + 0.15*exp2(-0.36*dot(b,b)));
}

vec3 seaLight(vec2 p, vec3 rgb, float t, float gust) {
  float horizon = 2266.0 + 0.0051*p.x;
  float d = p.y - horizon;
  if (d < -8.0) return rgb;

  float farLine = smoothstep(-8.0,-2.0,d);
  float nearSea = smoothstep(7.0,203.0,d);
  float surf = smoothstep(143.0,248.0,d);
  float water = 1.0 - smoothstep(2520.0,2599.0,p.y);
  float x = p.x;
  float breeze = 1.0 + 0.13*gust;
  float swell = 7.6*log(1.0+0.033*max(d,0.0)) - 1.68*t + 0.0038*x + 0.38*sin(0.011*x-0.68*t);
  float smallWave = 0.082*d + 0.012*x - 2.75*t + 0.41*sin(0.026*x + 0.78*t);
  float wash = 0.99*t + 0.0037*x + 0.53*sin(0.62*t - 0.0071*x);
  float pull = smoothstep(6.0,39.0,d)*water*breeze;
  vec2 current = vec2((6.0+10.0*nearSea)*sin(swell+0.81) + 2.7*cos(smallWave),
                      (1.5+4.2*nearSea)*cos(swell) + (0.65+0.6*nearSea)*sin(smallWave));
  vec2 runup = vec2(6.2*sin(wash-1.1), 10.2*cos(wash) + 1.4*sin(smallWave));
  float beach = (1.0-smoothstep(850.0,1190.0,x))*smoothstep(2495.0,2548.0,p.y);
  vec2 q = p + pull*mix(current,runup,surf)*(1.0-beach);
  vec3 c = mix(rgb,coast(q),smoothstep(2.0,10.0,d));

  float crest = smoothstep(0.30,0.78,c.r) * (1.0-smoothstep(2448.0,2474.0,q.y));
  float roll = 0.5 + 0.5*sin(q.x*0.016 + q.y*0.046 + t*2.36 + 1.7*sin(q.x*0.031-t));
  float flash = smoothstep(0.61,1.0,roll);
  c += vec3(0.023,0.037,0.041)*water*pull*(0.55*sin(swell)+0.27*cos(smallWave))*(1.0-surf);
  c += vec3(1.0,0.96,0.84)*crest*farLine*(0.17*flash-0.084*(1.0-roll));

  float gleam = 0.0;
  if (d < 12.0) gleam += 0.51*seaGlint(vec2(q.x,q.y-horizon),t,1.0);
  if (abs(q.y-2310.5) < 18.0) gleam += seaGlint(vec2(q.x,q.y-2310.5),t,2.0);
  float breaker = 2409.0 + 0.000021*(x-1430.0)*(x-1430.0);
  if (x < 2920.0 && abs(q.y-breaker) < 18.0)
    gleam += seaGlint(vec2(q.x,q.y-breaker),t,3.0)*(1.0-smoothstep(2750.0,2920.0,x));
  c = mix(c,vec3(1.0,0.988,0.89),(0.58+0.38*crest)*gleam*farLine);
  float foam = smoothstep(0.02,0.24,c.b-c.r)*(1.0-smoothstep(0.27,0.43,c.b-c.r));
  c += vec3(0.064,0.059,0.04)*surf*water*foam*smoothstep(-0.15,0.98,sin(wash));
  return clamp(c,0.0,1.0);
}
`;

const eyes = `
vec3 eyeMotion(vec2 p, vec3 rgb, float shut, vec2 gaze) {
    if (p.y < 592. || p.y > 643. || p.x < 1947. || p.x > 2117. || (p.x > 2005. && p.x < 2057.)) return rgb;
    bool rightEye = p.x > 2034.;
    float x = p.x;
    float y = p.y;
    float s = rightEye ? (2114.5 - x) / 54.8 : (x - 1949.) / 53.9;
    float u = clamp(s, 0., 1.);
    float arch = 4. * u * (1. - u);
    float d = u - .36;
    float upper = (rightEye ? 600.65 : 602.45) + 31.0 * d*d + (rightEye ? 1.4 : .45) * pow(u, 5.);
    float lower = (rightEye ? 633.6 : 635.4) - 52. * (u-.455)*(u-.455) - 9.5 * pow(1.-u, 16.) - 2. * pow(u, 6.);
    float irisX = rightEye ? 2084.35 : 1980.65;
    float pupil = smoothstep(upper+2.5, upper+4.4, y) * (1. - smoothstep(lower-2.4, lower-.9, y));
    pupil *= 1. - smoothstep(17.5, 22., abs(x-irisX));
    vec3 ink = rgb;
    if (pupil > .001 && dot(gaze,gaze) > .00001) {
        vec2 shift = gaze * vec2(3.1, 1.6);
        float irisY = rightEye ? 615.05 : 616.5;
        float dx = x-irisX-shift.x;
        float dy = y-irisY-shift.y;
        float edgeIris = smoothstep(14.85,16.8,sqrt(dx*dx+dy*dy));
        vec3 moved = mix(art(p - shift),vec3(.982,.986,.983),edgeIris);
        float amount = min(1.,length(shift));
        ink = mix(ink,moved,pupil*amount);
    }
    if (shut <= .001) return ink;
    float fringe = rightEye ? 2114.6 - .24 * max(y-611., 0.) - .31 * max(607.-y,0.) : 1949.6 - .058*(y-604.);
    float edge = rightEye ? fringe-x : x-fringe;
    float ceiling = upper - 6.1;
    if (rightEye) ceiling = max(ceiling, 599.9 - 4.4*smoothstep(0.,8.,abs(x-2097.4)));
    float inside = smoothstep(-1.,1.,edge) * (1.-smoothstep(.967,1.04,s));
    inside *= smoothstep(ceiling-1.3,ceiling+1.1,y) * (1. - smoothstep(max(lower+5.,628.),max(lower+6.5,630.),y));
    if (inside <= .001) return ink;

    float meet = 616.5 + 11.8 * arch + .5 * u - (rightEye ? 1. : 0.);
    float top = mix(upper, meet, shut);
    float bottom = mix(max(lower,meet), meet, shut*shut);
    float under = smoothstep(598.,638.,y);
    vec3 skinBright = mix(vec3(1.,.997,.993),vec3(1.,.994,.883),.78*u + .22*under);
    vec3 skinShade = mix(vec3(.996,.985,.885),vec3(.996,.912,.838),under);
    vec3 skin = rightEye ? skinShade : skinBright;
    float aa = 1.36;
    float onLid = top-y;
    skin -= vec3(.024,.071,.069) * exp(-.013*(onLid-2.)*(onLid-2.)) * (.25 + .75*arch);
    float opening = smoothstep(top-aa,top+aa,y) * (1.-smoothstep(bottom-aa,bottom+aa,y));
    vec3 eye = mix(skin,ink,opening);
    float lid = 1. - smoothstep(.08,1.95,abs(y-bottom));
    eye = mix(eye,vec3(.195,.146,.145),lid * (1.-smoothstep(.28,.78,u)) * (1.-shut) * .76);
    float line = (1.64 + 1.19*(1.-u)) * (1.-.25*shut) * (1.-.88*smoothstep(.72,1.,u));
    float flare = exp(-1100.*(u-.178)*(u-.178)) + .62 * exp(-910.*(u-.32)*(u-.32));
    float point = line + flare * 1.65;
    float stroke = 1. - smoothstep(point-aa,point+aa,abs(onLid));
    vec3 lash = mix(vec3(.014,.018,.045),vec3(.055,.041,.039),smoothstep(.3,.86,u));
    eye = mix(eye,lash,stroke);
    return mix(ink,eye,inside*smoothstep(0.,.17,shut));
}
`;

const cameraVert = `
out vec2 radius;
flat out float disparity;
void main(){
  // Reproject a pinhole cloud. Its authored distances follow the horizon, cloud banks and receding shore.
  int i = gl_InstanceID;
  vec2 p = vec2(i%218, i/218)*vec2(19.,15.) - vec2(60.);
  vec2 st = p/size;
  float height = p.y-(2266.+p.x*.0051);
  float billow = textureLod(paint,st,4.).r;
  float clearSky = .045+.009*cos(st.x*12.);
  float cloud = .095+.045*sin(st.x*7.+st.y*3.)+.054*billow;
  float invZ = mix(clearSky,cloud,smoothstep(.12,.75,billow))*(1.-.85*smoothstep(1630.,2260.,p.y));
  float coastZ = .019+.23*smoothstep(.0,385.,height);
  invZ = mix(invZ,coastZ,smoothstep(-25.,30.,height));
  float z=1./invZ;
  vec3 point=vec3((p-center)*z/focal,z)-vec3(eye,0.);
  vec2 pixel=point.xy*focal/point.z;
  vec2 q=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;
  radius=q*3.;
  vec2 tangent=vec2(19.,15.)*z/focal;
  vec2 spread=tangent*focal/point.z;
  vec2 at=(pixel+spread*radius+eye*anchor)*zoom;
  gl_Position=vec4(at/center*vec2(1.,-1.),0.,1.);
  disparity=invZ;
}
`;

const cameraFrag = `
in vec2 radius;
flat in float disparity;
out vec4 color;
void main(){
  float w=.125*exp(-.5*dot(radius,radius));
  color=vec4(disparity*3.,0.,0.,1.)*w;
}
`;

const skyVert = `
out vec2 uv;
void main(){
  uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}
`;

const skyFrag = `
in vec2 uv;
out vec4 color;
vec3 skyAt(vec2 p) {
  float height=negateStep(1600.,2260.,p.y);
  float crown=bell((p.x-1820.)/1030.)*negateStep(750.,1590.,p.y);
  float cloud=sin(t*.34+p.y*.0035-.1)*.53+sin(t*.19+p.x*.0012+p.y*.001)*.34;
  float front=.57*sin(.39*t-p.y*.004+p.x*.003)+.43*sin(t*.22-p.x*.009+p.y*.002);
  float slow=sin(.202*t-.9);
  vec2 move=vec2(43.*slow*height+26.*cloud+10.*front,13.*cloud+21.*crown*sin(t*.29)+5.*front);
  vec2 q=p+height*move;
  vec3 rgb=coast(q);
  float sun=sin(t*.71+.0013*p.x+.002*p.y)+.45*sin(t*1.108+.012*p.y+.005*p.x);
  float bright=smoothstep(.36,.94,rgb.r);
  float vapor=sin(.006*q.x+.011*q.y-.59*t+1.3*sin(.009*q.y+.45*t));
  rgb+=height*(bright*.019*sun+(.009*front+.006*vapor)*smoothstep(.13,.6,rgb.r))*vec3(1.,.86,.59);
  return rgb;
}
void main(){
  vec2 p=(vec2(uv.x,1.-uv.y)-.5)*size/zoom+center;
  vec4 d=texture(depthField,uv);
  float distanceZ=d.r/max(3.*d.a,.0001);
  p+=(distanceZ-anchor)*eye;
  vec3 rgb=skyAt(p);
  rgb=seaLight(p,rgb,t,clamp(wind,-1.,1.));
  color=vec4(rgb,1.);
}
`;

const cloth = `
uniform int part;
uniform vec4 strand;
uniform vec3 bend;
uniform vec3 folds[12];

// Integrate the turning tangent from the anchored root. The transverse offset
// follows the local tangent so a turn does not stretch a lock across its width.
vec2 lockOffset(vec2 p){
  float span=length(strand.zw);
  vec2 axis=strand.zw/span, normal=vec2(-axis.y,axis.x);
  float u=dot(p-strand.xy,axis)/span;
  float radius=.18*span;
  float v=radius*tanh(dot(p-strand.xy,normal)/radius);
  float s=max(0.,u-.18);
  vec3 along=s-vec3(0.,.29,.57);
  vec3 reach=clamp(along/.18,0.,1.);
  vec3 arc=span*reach*(along-.09*reach);
  vec3 angle=clamp(bend,vec3(-.28),vec3(.28));
  vec3 sine=sin(angle),cosine=cos(angle)-1.;
  vec3 weight=vec3(arc.x-arc.y,arc.y-arc.z,arc.z);
  vec3 slope=vec3(reach.x-reach.y,reach.y-reach.z,reach.z);
  return axis*(dot(weight,cosine)-v*dot(slope,sine))+
         normal*(dot(weight,sine)+v*dot(slope,cosine));
}

vec3 pleats(vec2 p){
  float x=p.x,y=p.y;

  float flare=negateStep(1580.,2050.,x);
  float drop=mix(590.,475.,flare);
  float s=clamp((y-1247.)/drop,0.,1.);
  float pinned=negateStep(2150.,2258.,x)+.33*smoothstep(1670.,1810.,y);
  float freeEnd=smoothstep(0.,.93,s)*min(pinned,1.);
  freeEnd*=1.-bell((x-1810.)/70.)*negateStep(1390.,1510.,y);
  float panel=clamp(8.36+(x-2140.)*10.5/max(400.,y-850.),0.,10.999);
  int i=int(panel);
  float w=fract(panel);
  vec3 f=mix(folds[i],folds[i+1],smoothstep(0.,1.,w));
  float lift=mix(f.x,f.y,smoothstep(.18,1.,s));
  float twist=f.z*smoothstep(.42,1.,s);
  float billow=freeEnd*(.067*lift+.019*twist);
  vec2 axis=p-vec2(2180.,1240.);
  vec2 swing=vec2(-axis.y,axis.x)*billow-axis*.5*billow*billow;
  float fan=freeEnd*(.64+.36*flare);
  swing.x+=fan*(4.8*twist+2.4*f.x*sin(6.28318*w));
  swing.y+=fan*(13.8*twist-4.3*lift);
  float lit=fan*((f.y-f.x)*.033+twist*.039+.018*lift*cos(6.28318*w));
  return vec3(swing,lit);
}
`;

const hem = `
uniform highp usampler2D lockIds;
uniform int part;

float hemLine(float x){
  if(x<1841.)return 1729.-1.87*(x-1822.);
  if(x<2020.)return 1693.7+.481*(x-1841.)+1.7*smoothstep(1910.,1926.,x);
  if(x<2100.)return 1792.+.39*(x-2078.);
  if(x<2146.)return 1800.6-.037*(x-2100.);
  return 1796.+.306*(x-2146.);
}

float belowEdge(vec2 p){
  float x=p.x;
  float left=smoothstep(1814.,1821.,x)*negateStep(1970.,1978.,x);
  float right=smoothstep(2072.,2078.,x)*negateStep(2210.,2216.,x);
  float bottom=x<2020.?1773.+.18*(x-1820.):1815.;
  bottom=clamp(bottom,1773.,1821.);
  float line=mix(bottom,hemLine(x),left+right);
  float aa=.88*exp2(lod);
  return smoothstep(line-aa,line+aa,p.y);
}

// The rear lining continues behind the two legs. Its exposed portion grows
// as the front pleats swing away from the stationary silhouette.
vec4 lining(vec2 p){
  float x=p.x;
  bool left=x<2020.;
  float edge=left?1770.+.17*(x-1820.):1811.+.04*(x-2079.);
  float w=left?smoothstep(1805.,1819.,x)*negateStep(1975.,1986.,x)
              :smoothstep(2063.,2076.,x)*negateStep(2200.,2209.,x);
  float aa=.85*exp2(lod);
  float a=w*negateStep(edge-aa,edge+aa,p.y);
  float depth=edge-p.y;
  vec3 blue=art(vec2(1810.-.13*(x-1820.),1755.-min(23.,depth*.36)));
  vec3 fold=art(vec2(2011.+.28*(x-1960.),1792.-min(19.,depth*.4)));
  vec3 rgb=mix(blue,fold,smoothstep(1816.,1962.,x));
  rgb*=.94-.13*smoothstep(0.,42.,depth);
  rgb*=.45+.55*smoothstep(.5,2.7,depth);
  return vec4(rgb*a,a);
}

vec4 legs(vec2 p,vec4 original){
  if(p.y>1823.)return original;
  bool left=p.x<2020.;
  float x=p.x, y=p.y;
  float inner=left?1824.+.052*(y-1729.):2078.1+.192*(y-1793.);
  float outer=left?1968.2-.233*(y-1756.):2209.-.048*(y-1813.);
  float aa=.80*exp2(lod);
  float a=smoothstep(inner-aa,inner+aa,x)*negateStep(outer-aa,outer+aa,x);
  float feet=smoothstep(left?1798.:1816.,1823.,y);
  if(a<.001)return original*feet;
  float inside=clamp(x,left?1833.:2086.,left?1961.:2203.);
  float edge=hemLine(inside);
  float dy=y-edge;
  vec3 skin=art(vec2(inside,edge+8.+.17*max(-dy,0.)));
  skin*=.95-.07*smoothstep(0.,42.,-dy);
  skin=mix(skin,art(p),smoothstep(5.,14.,dy)*smoothstep(2.,8.,min(x-inner,outer-x)));
  skin*=.40+.60*smoothstep(0.,2.7,min(x-inner,outer-x));
  return mix(vec4(skin*a,a),original,feet);
}
`;

const personVert = `
layout(location=0) in vec2 point;
out vec2 pixel;
out float sheen;
void main() {
  pixel=point;
  float x=point.x,y=point.y;
  vec2 q=point;
  float dx=x-2032.;
  float side=sign(dx);
  float wide=abs(dx);
  float body=negateStep(1170.,2420.,y);
  float chest=bell((y-915.)/315.);
  float head=negateStep(713.,884.,y);
  float arm=smoothstep(160.,242.,wide)*smoothstep(875.,1090.,y)*negateStep(1560.,1750.,y);
  float breath=sin(1.53*t-.3)+.19*sin(3.06*t+.19);
  float shoulder=sin(.95*t+.32);
  float hip=sin(.74*t)+.29*sin(1.8*t);
  float turn=.022*neck.x+.012*shoulder+.024*attention;
  float fringe=negateStep(512.,621.,y)*smoothstep(435.,578.,y)*negateStep(75.,148.,wide);
  float along=clamp((wide-76.)/364.+.32*smoothstep(630.,1000.,y),0.,1.);
  float tress=smoothstep(80.,210.,wide)*smoothstep(450.,690.,y);
  float sleeve=216.+.48*(y-831.);
  float lock=mix(negateStep(806.,895.,y),negateStep(1060.,1165.,y),
        smoothstep(sleeve-72.,sleeve+50.,wide));
  tress*=lock;
  float h=max(tress,head);
  float a=turn*h;
  vec2 v=point-vec2(2032.,775.);
  q+=vec2(-v.y,v.x)*a-.5*v*a*a;
  q.x+=(hip*4.+neck.x*5.)*body+chest*2.1*shoulder;
  q.y-=breath*(chest*4.+h*2.6);
  q+=h*vec2(6.5*neck.x,6.*neck.y+2.*sin(.97*t)-5.*attention);
  q.x+=side*chest*breath*1.32;
  float tail=smoothstep(0.,1.,along);
  float phase=1.78*along+.0023*(y-580.)+.61*side;
  float billow=sin(2.38*t+.46*sin(.88*t)-phase)+.36*sin(4.2*t-1.85*phase);
  float wave=sin(2.93*t+.37*cos(.57*t)-1.38*phase)+.26*cos(5.62*t-2.15*phase);
  q+=tail*tress*vec2(-15.*wind-8.*billow,9.*wave-10.*wind+5.*billow);
  if(part>0)q+=lockOffset(point);
  float bang=sin(3.74*t+.042*x-.015*y)*.85+.55*sin(5.1*t+.082*x);
  q.x-=fringe*(3.2*wind+1.65*bang);
  q.y+=fringe*1.3*sin(3.41*t+.04*x);
  float collar=bell((y-1018.)/56.)*bell((x-2109.)/83.);
  float knot=bell((y-1062.)/68.)*bell((x-2021.)/44.);
  q.y+=collar*(6.*sin(t*4.74-.015*x)-8.*wind)+3.*knot*sin(t*3.62);
  q.x-=collar*(4.1*wind+3.4*sin(t*3.93))+knot*(7.3*wind+4.*sin(t*4.26));
  float hem=bell((y-1192.)/71.)*negateStep(130.,228.,wide);
  q.y+=hem*(6.2*sin(t*2.9+.013*x)-5.8*wind);
  q.x-=hem*(6.5*wind);
  vec3 cloth=vec3(0.);
  if(part!=-1&&y>1247.&&y<1850.)cloth=pleats(point);
  q+=cloth.xy;
  q.x+=arm*(shoulder*2.6-.9*wind);
  q.y+=arm*(2.1*shoulder+2.5*neck.y);
  float invZ=.407+.017*head+.022*chest+.028*smoothstep(1247.,1550.,y)*negateStep(1650.,2020.,x)*negateStep(1750.,1830.,y)+.019*arm+.022*tress*side;
  q-=eye*(invZ-anchor);
  sheen=.036*tress*(wind+wave*.5)+cloth.z+.021*chest*breath;
  if(part>0)sheen+=.11*bend.y*smoothstep(.22,.96, dot(point-strand.xy,strand.zw)/dot(strand.zw,strand.zw));
  gl_Position=vec4((q-center)*zoom/center*vec2(1.,-1.),0.,1.);
}
`;

const frameVert = `
layout(location=0) in vec2 point;
out vec2 pixel;
out float sheen;
void main(){
  pixel=point;
  vec2 q=point;
  float x=q.x, y=q.y;
  bool left=x<2000.;
  float vegetation;
  float invZ;
  if(left){
    float plant=smoothstep(40.,180.,x)*smoothstep(1730.,1890.,y);
    float height=mix(280.,800.,bell((x-276.)/169.));
    float freedom=plant*smoothstep(.0,.95,(2620.-y)/height);
    float sway=8.*sin(t*2.5-y*.009)+5.5*sin(4.15*t-y*.012+x*.029)+3.*cos(1.13*t)+23.*wind;
    q.x-=freedom*sway;
    q.y+=freedom*(2.5*sin(t*3.4-x*.02)+.034*sway);
    invZ=mix(.865,.771,plant);
    sheen=plant*freedom;
  }else{
    float plant=smoothstep(2090.,2260.,y)*negateStep(3850.,3935.,x);
    float freedom=plant*smoothstep(.0,.9,(2610.-y)/mix(320.,538.,smoothstep(3180.,3700.,x)));
    float sway=(7.*sin(2.82*t-y*.008+x*.014)+4.*sin(4.8*t+x*.036)+17.*wind);
    q.x-=sway*freedom;
    q.y+=freedom*3.*sin(3.*t+x*.009);
    float vine=negateStep(3660.+.21*y,3702.+.21*y,x)*negateStep(900.,1200.,y)*smoothstep(90.,440.,y);
    q.x+=vine*(4.*sin(1.34*t-y*.005)-6.*wind);
    invZ=mix(.865,.80,plant);
    sheen=plant*freedom;
  }
  // The walls narrow to 65 source pixels at the sand. Keep both silhouettes in frame.
  float footing=smoothstep(1680.,2500.,y)*negateStep(110.,300.,min(x,4000.-x));
  float outward=max(0.,left?eye.x:-eye.x);
  float limit=inversesqrt(1.+sq(outward/6.));
  q-=(invZ-anchor)*eye*vec2(mix(1.,limit,footing),1.);
  gl_Position=vec4((q-center)*zoom/center*vec2(1.,-1.),0.,1.);
}
`;

const layerFrag = `
in vec2 pixel;
in float sheen;
out vec4 color;
void main(){
  vec3 m=matte(pixel);
#ifdef PERSON
  if(part==-2){color=lining(pixel); return;}
  if(part>=0){
    ivec2 at=ivec2(floor(pixel))-ivec2(1450,350);
    int owner=0;
    if(all(greaterThanEqual(at,ivec2(0)))&&all(lessThan(at,ivec2(1150,850))))owner=int(texelFetch(lockIds,at,0).r);
    if(part!=owner||m.g<.001||pixel.y>1823.)discard;
  }
#else
  if(m.g<.001)discard;
#endif
  vec3 rgb=art(pixel);
  vec3 sky=under(pixel);
  vec3 edge=abs(rgb-sky);
  float a=max(m.r,m.g*smoothstep(.09,.58,max(max(edge.r,edge.g),edge.b)));
  vec3 varnish=vec3(0.);
#ifdef PERSON
  rgb=eyeMotion(pixel,rgb,shut,gaze);
  float light=sin(.82*t-.003*pixel.x-.007*pixel.y+sin(.48*t));
  float hair=negateStep(704.,890.,pixel.y)*smoothstep(.22,.46,1.-rgb.r);
  float glimmer=bell((pixel.y-503.-.07*(pixel.x-2020.)-33.*sin(1.23*t))*.033);
  varnish+=hair*glimmer*vec3(.071,.063,.084)*(.54+.46*light);
  varnish+=(sheen+.011*light)*vec3(1.,.92,.88);
  if(pixel.y>681.&&pixel.y<718.&&abs(pixel.x-2032.)<34.){
    float smile=bell((pixel.y-700.)*.11)*bell((pixel.x-2032.)*.038);
    vec2 lift=vec2(0.,6.8*sq((pixel.x-2032.)/17.)*attention*smile);
    rgb=mix(rgb,art(pixel+lift),smile);
  }
#else
  float glint=max(0.,sin(t*1.7+pixel.y*.008+pixel.x*.017));
  varnish=vec3(.064,.055,.023)*sheen*glint;
#endif
  vec3 premult=clamp(rgb-sky*(1.-a),vec3(0.),vec3(a));
  color=vec4(clamp(premult+varnish*a,vec3(0.),vec3(a)),a);
#ifdef PERSON
  if(part<0)color=legs(pixel,color);
  else if(pixel.y>1685.)color*=1.-belowEdge(pixel);
#endif
}
`;

const dustVert = `
out vec2 local;
flat out vec3 tint;
flat out float opacity;
float randomSeed(float x){return fract(sin(x*21.319)*1542.663);}
void main(){
  float i=float(gl_InstanceID)+.71;
  float r=randomSeed(i), z=randomSeed(i+3.2), h=randomSeed(i+5.4);
  float age=fract(t*(.041+.055*r)+h);
  float plane=randomSeed(i+11.);
  vec2 c=vec2(4230.*fract(randomSeed(i+7.)*52.-age*.42)-115.,
              2010.*z+370.-age*(305.+215.*plane));
  float rotation=t*(1.986+1.79*h)+i;
  c+=vec2(19.*sin(rotation*.56)-26.*wind,49.*cos(.41*rotation)-18.*wind);
  c-=(.5+.5*plane-anchor)*eye;
  float scatter=smoothstep(.63,1.,plane);
  float span=2.4+3.8*r+9.4*scatter;
  float light=sq(.5+.5*sin(1.82*t+i*6.));
  float face=smoothstep(.7,1.3,length((c-vec2(2030.,618.))/vec2(300.,400.)));
  opacity=face*smoothstep(0.,.17,age)*negateStep(.73,1.,age)*(.21+.68*light)*(.92-.68*scatter);
  opacity*=smoothstep(.0,145.,min(c.x+90.,4090.-c.x));
  local=2.*vec2(gl_VertexID%2,gl_VertexID/2)-1.;
  vec2 q=span*local*vec2(1.,.38+.43*scatter+.17*sin(rotation));
  float a=sin(rotation*.43)*.83;
  c+=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
  tint=mix(vec3(1.,.915,.693),vec3(1.,1.,1.),h);
  gl_Position=vec4((c-center)*zoom/center*vec2(1.,-1.),0.,1.);
}
`;

const dustFrag = `
in vec2 local;
flat in float opacity;
flat in vec3 tint;
out vec4 color;
void main(){
  float a=opacity*negateStep(.06,1.,dot(local,local));
  color=vec4(tint*a,a);
}
`;

const lockPaths = [{"name":"west-ribbon","path":"M392 219 L403 251 Q379 270 349 278 L291 304 L182 331 L115 406 L57 401 L70 337 L142 283 L318 255 Z","root":[359,263],"end":[78,387]},{"name":"west-sweep","path":"M321 306 L360 346 L326 392 Q285 409 269 450 L276 514 L277 542 L254 555 L207 577 L151 633 L117 617 L156 549 L224 534 L221 476 L197 438 L261 347 Z","root":[304,382],"end":[142,615]},{"name":"west-lock","path":"M347 370 L375 406 L352 434 L339 447 L329 463 L321 488 L311 520 L300 538 L288 542 L275 536 L275 514 L281 453 L314 411 Z","root":[353,395],"end":[293,537]},{"name":"west-bent","path":"M333 498 L356 566 L271 608 L231 632 L206 651 L188 697 L174 702 L142 677 L156 639 L184 599 L225 571 L255 545 L282 538 L296 534 L304 523 L315 516 Z","root":[314,568],"end":[175,690]},{"name":"west-point","path":"M277 605 L304 588 L330 596 L270 636 L247 662 L228 689 L189 731 L177 714 L201 674 L238 642 Z","root":[260,637],"end":[190,711]},{"name":"west-tail","path":"M267 642 L302 615 L307 638 Q286 669 282 703 L276 754 L264 774 L268 813 L223 815 L219 698 L244 665 Z","root":[279,637],"end":[253,798]},{"name":"west-fringe","path":"M328 721 L369 731 L325 775 L303 786 L268 791 L264 774 L276 754 L302 733 Z","root":[342,736],"end":[268,775]},{"name":"west-shoulder","path":"M350 742 L371 747 L361 778 L349 805 L297 820 L291 787 L331 771 Z","root":[357,766],"end":[306,802]},{"name":"east-ribbon","path":"M867 352 L902 374 L1000 418 L1091 410 L1096 472 L990 467 L909 437 L889 414 Z","root":[888,400],"end":[1074,434]},{"name":"east-outer","path":"M930 482 L952 485 L1056 604 L1051 713 L981 724 L967 690 L1008 656 L984 597 L952 544 Z","root":[948,516],"end":[985,701]},{"name":"east-curl","path":"M921 509 L947 527 L982 617 L966 708 L886 752 L879 744 L879 700 L864 642 L908 645 L937 627 L933 552 Z","root":[936,541],"end":[883,733]},{"name":"east-inner","path":"M901 504 L915 504 L933 545 L929 593 L889 612 L872 586 L902 570 L906 539 Z","root":[921,533],"end":[884,593]},{"name":"east-fork","path":"M772 381 L794 391 L821 425 L835 467 L814 496 L790 453 L770 439 Z","root":[796,421],"end":[816,486]},{"name":"east-filament","path":"M813 429 L835 439 L867 480 L854 512 L833 485 L823 456 Z","root":[833,451],"end":[854,492]},{"name":"east-shoulder","path":"M816 755 L835 758 L835 830 L819 830 L817 767 Z","root":[819,780],"end":[825,815]},{"name":"west-escape","path":"M245 444 L244 462 L206 505 L109 514 L75 463 L112 442 L156 470 L188 462 Z","root":[239,458],"end":[102,466]},{"name":"east-escape","path":"M777 232 C854 245 965 249 983 289 L960 329 L923 311 L941 290 L814 267 L788 251 Z","root":[805,249],"end":[951,303]},{"name":"east-cross","path":"M872 490 L884 491 L911 504 L884 551 L841 581 L823 566 L861 531 Z","root":[882,498],"end":[835,566]},{"name":"east-flick","path":"M783 502 Q824 517 858 519 L925 528 L920 549 L850 542 L800 523 Z","root":[790,508],"end":[910,534]},{"name":"east-flyaway","path":"M967 497 L1021 502 L1017 528 L979 532 Z","root":[961,515],"end":[1008,513]}];
function mode(speed,drag) {
  let x=0,v=0;
  return (input,h)=>{
    v+=((input-x)*speed*speed-2*drag*speed*v)*h;
    x+=h*v;
    return x;
  };
}

function cutLocks(gl, mesh) {
  const w=1150,h=850;
  const ids=new Uint8Array(w*h);
  const c=document.createElement('canvas');
  c.width=w; c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  const locks=lockPaths.map(({name,path,root,end},i)=>{
    const numbers=path.match(/-?[\d.]+/g).map(Number);
    const xs=numbers.filter((_,k)=>k%2===0),ys=numbers.filter((_,k)=>k%2);
    const x=Math.min(...xs),y=Math.min(...ys),width=Math.max(...xs)-x,height=Math.max(...ys)-y;
    ctx.clearRect(x,y,width,height);
    ctx.fill(new Path2D(path));
    const alpha=ctx.getImageData(x,y,width,height).data;
    for(let row=0;row<height;row++)for(let col=0;col<width;col++){
      if(alpha[(col+row*width)*4+3]>127) ids[x+col+(y+row)*w]=i+1;
    }
    const dx=end[0]-root[0],dy=end[1]-root[1];
    const length=Math.hypot(dx,dy);
    const phase=i*2.39996;
    const rate=1.14-.29*Math.min(1,length/300)+.14*Math.sin(phase);
    const trailing=name==='east-cross'||name==='east-flick'||name==='east-flyaway';
    const amplitude=trailing?.48:name==='west-sweep'?.80:1;
    const gridX=1430+7*Math.floor((x+20)/7);
    const gridY=316+7*Math.floor((y+34)/7);
    return {name,id:i+1,axis:[1450+root[0],350+root[1],dx,dy],
      draw:mesh(gridX,gridY,width+10,height+10,7),
      phase,rate,amplitude,base:mode(11.7*rate,.76),middle:mode(9.4*rate,.58),tip:mode(10.6*rate,.52),
      bend:new Float32Array(3)};
  });
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8UI,w,h,0,gl.RED_INTEGER,gl.UNSIGNED_BYTE,ids);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  return locks;
}

function windRig(locks) {
  const panels=Array.from({length:12},(_,i)=>({
    belly:mode(7.6+.53*Math.cos(i*1.8),.79),
    edge:mode(8.8+1.23*Math.sin(i*2.1),.59),
    curl:mode(12.1+1.92*Math.cos(i*2.4),.62)
  }));
  const folds=new Float32Array(3*panels.length);
  let previous=-1,oldWind=0;
  return function step({t,wind}){
    const dt=previous<0?1:Math.min(t-previous,.1);
    if(dt<=0)return folds;
    const n=Math.ceil(dt*120),h=dt/n;
    for(let j=1;j<=n;j++){
      const time=t-dt+j*h;
      const breeze=oldWind+(wind-oldWind)*j/n;
      const pulse=.55*Math.sin(2.01*time+.55*Math.sin(time*.73))+.28*Math.sin(3.75*time-.63);
      for(const lock of locks){
        const {phase,axis,bend,rate,amplitude}=lock;
        const side=axis[0]<2030?-1:1;
        const local=rate*time;
        const flutter=.53*Math.sin(local*3.85+phase+.38*Math.sin(time*1.44))+
                      .34*Math.sin(local*5.98+phase*.81)+.13*Math.sin(local*8.08+phase);
        const lift=(1+.29*Math.sin(.72*time+phase))*(.58*breeze+.34*pulse);
        const force=lift+.59*flutter+.21*Math.sin(2.42*time+phase);
        const sign=axis[3]>.64*Math.abs(axis[2])?1:-side;
        const scale=sign*amplitude*(.165-.028*Math.cos(phase));
        const root=lock.base(force*scale,h);
        const mid=lock.middle(root+.035*sign*amplitude*flutter,h);
        const tip=lock.tip(mid+.025*sign*amplitude*Math.sin(local*6.9+phase),h);
        bend[0]=root; bend[1]=mid; bend[2]=tip;
      }
      for(let i=0;i<panels.length;i++){
        const p=panels[i],k=3*i;
        const delay=(11-i)*.074;
        const u=time-delay;
        const front=.54*Math.sin(2.42*u+.53*Math.sin(u*1.15))+.32*Math.sin(3.98*u+.45)+.14*Math.sin(6.2*u-.3);
        const pressure=.70*breeze+.62*front;
        const tension=i>0?folds[k-2]:0;
        folds[k]=p.belly(pressure,h);
        folds[k+1]=p.edge(.82*folds[k]+.18*tension+.16*Math.sin(5.*u-i*.54),h);
        folds[k+2]=p.curl(folds[k+1]-folds[k]+.30*Math.cos(6.3*u-i*.85),h);
      }
    }
    oldWind=wind; previous=t;
    return folds;
  };
}

export function createScene(gl, start, mask, behind) {
  const header='#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n'+shared;
  const target=gl.TEXTURE_2D;
  function pass(label,vertex,fragment){
    const program=gl.createProgram();
    for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,header+'\n'+code);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    return {program,label};
  }
  const depth=pass('Depth',cameraVert,cameraFrag);
  const horizon=pass('Sea and sky',skyVert,sea+skyFrag);
  const figure=pass('Portrait',cloth+personVert,'#define PERSON\n'+eyes+hem+layerFrag);
  const border=pass('Tunnel mouth',frameVert,layerFrag);
  const seeds=pass('Light',dustVert,dustFrag);

  function texture(unit,image) {
    const id=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(target,id);
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,image?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    if(image){
      gl.texImage2D(target,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.generateMipmap(target);
    }
    return id;
  }
  const base=texture(0,start);
  texture(1,mask);
  texture(2,behind);
  const buffer=gl.createFramebuffer(),field=texture(3);
  const floating=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
  gl.texImage2D(target,0,floating?gl.RGBA16F:gl.RGBA8,640,416,0,gl.RGBA,floating?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,target,field,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Could not allocate the depth map');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);

  function mesh(x,y,w,h,step) {
    const rows=Math.ceil(h/step),cols=Math.ceil(w/step);
    const vertices=new Float32Array(2*(rows+1)*(cols+1));
    const indices=new Uint32Array(6*rows*cols);
    let v=0,i=0;
    for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
      const a=v/2,b=a+cols+1;
      vertices[v++]=x+k*step;
      vertices[v++]=y+j*step;
      if(k===cols||j===rows)continue;
      indices[i++]=a; indices[i++]=b; indices[i++]=a+1;
      indices[i++]=b; indices[i++]=b+1; indices[i++]=a+1;
    }
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.enableVertexAttribArray(0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return ()=>{
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
      gl.bindVertexArray(null);
    };
  }

  const locks=cutLocks(gl,mesh);
  const drive=windRig(locks);
  const actor=mesh(1430,316,1190,1530,7);
  const legs=mesh(1745,1625,532,980,7);
  const lining=mesh(1780,1646,462,182,7);
  const left=mesh(0,0,684,2600,14);
  const right=mesh(2990,0,1010,2600,14);
  for(const p of [depth,horizon,figure,border,seeds]){
    if(!gl.getProgramParameter(p.program,gl.LINK_STATUS)){
      const logs=gl.getAttachedShaders(p.program).map(s=>gl.getShaderInfoLog(s));
      throw Error(p.label+' '+gl.getProgramInfoLog(p.program)+' '+logs.join('\n'));
    }
    gl.useProgram(p.program);
    const uniforms={};
    for(let i=0;i<gl.getProgramParameter(p.program,gl.ACTIVE_UNIFORMS);i++){
      const name=gl.getActiveUniform(p.program,i).name;
      uniforms[name.replace('[0]','')]=gl.getUniformLocation(p.program,name);
    }
    for(const [i,name] of ['paint','cut','fill','depthField','lockIds'].entries()){
      if(uniforms[name])gl.uniform1i(uniforms[name],i);
    }
    p.uniforms=uniforms;
    p.bind=(state,eye,lod)=>{
      gl.useProgram(p.program);
      for(const key of ['t','shut','wind','attention'])if(uniforms[key])gl.uniform1f(uniforms[key],state[key]);
      for(const key of ['gaze','neck'])if(uniforms[key])gl.uniform2fv(uniforms[key],state[key]);
      if(uniforms.eye)gl.uniform2fv(uniforms.eye,eye);
      if(uniforms.lod)gl.uniform1f(uniforms.lod,lod);
    };
  }
  gl.disable(gl.DITHER);
  let previous,checked=false;
  function draw(state){
    const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
    const lod=Math.max(0,Math.log2(4000/width/1.026));
    const eye=[state.view[0]*84,state.view[1]*52];
    if(!previous||Math.hypot(eye[0]-previous[0],eye[1]-previous[1])>.02){
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
      gl.viewport(0,0,640,416);
      gl.clearColor(0,0,0,0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      depth.bind(state,eye,lod);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,218*184);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      previous=eye;
    }
    gl.viewport(0,0,width,height);
    horizon.bind(state,eye,lod);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    figure.bind(state,eye,lod);
    const u=figure.uniforms;
    gl.uniform3fv(u.folds,drive(state));
    gl.uniform1i(u.part,-2);
    lining();
    gl.uniform1i(u.part,-1);
    legs();
    gl.uniform1i(u.part,0);
    actor();
    for(const lock of locks){
      gl.uniform1i(u.part,lock.id);
      gl.uniform4fv(u.strand,lock.axis);
      gl.uniform3fv(u.bend,lock.bend);
      lock.draw();
    }
    border.bind(state,eye,lod);
    left();
    right();
    seeds.bind(state,eye,lod);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,73);
    gl.disable(gl.BLEND);
    if(!checked&&gl.getError()!==gl.NO_ERROR)throw Error('Invalid first frame');
    checked=true;
  }
  function detail(full) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(target,base);
    gl.texImage2D(target,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,full);
    gl.generateMipmap(target);
  }
  return { draw, detail };
}
