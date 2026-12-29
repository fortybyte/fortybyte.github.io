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
  float tail=along*along*(3.-2.*along);
  float delay=1.86*along+(y-580.)*.0022;
  float lockPhase=side*.72+y*.0165+wide*.012;
  float billow=sin(2.67*t-delay)+.43*sin(5.35*t-1.8*delay)+.24*sin(3.95*t-2.24*delay+lockPhase);
  float wave=sin(2.25*t-2.06*delay+lockPhase*.33)+.62*sin(4.12*t-1.75*delay+lockPhase*.77);
  vec2 bend=vec2(-20.*wind-11.*billow+3.*wave,
                 -13.*wind+13.*wave-8.*sin(1.92*t-delay));
  bend*=tail*tress;
  q+=bend;
  q.x-=fringe*(2.9*wind+1.9*sin(t*2.45+.027*x));
  q.y+=fringe*1.5*sin(3.41*t+.04*x);
  float collar=bell((y-1018.)/56.)*bell((x-2109.)/83.);
  float knot=bell((y-1062.)/68.)*bell((x-2021.)/44.);
  q.y+=collar*(6.*sin(t*4.74-.015*x)-8.*wind)+3.*knot*sin(t*3.62);
  q.x-=collar*(4.1*wind+3.4*sin(t*3.93))+knot*(7.3*wind+4.*sin(t*4.26));
  float hem=bell((y-1192.)/71.)*negateStep(130.,228.,wide);
  q.y+=hem*(6.2*sin(t*2.9+.013*x)-5.8*wind);
  q.x-=hem*(6.5*wind);
  float skirt=smoothstep(1222.,1530.,y)*negateStep(1720.,1900.,y);
  float flare=negateStep(1650.,2070.,x);
  float pin=smoothstep(2160.,2280.,x)*negateStep(1520.,1710.,y);
  float ripple=sin(t*3.63+x*.019+y*.009)+.55*sin(t*5.41+x*.024+y*.004);
  float sweep=sin(2.17*t+.008*x-.011*y);
  q.x+=skirt*(1.-pin)*((2.6+13.*flare)*sweep-(5.+15.*flare)*wind+2.*ripple);
  q.y+=skirt*(1.-pin)*((3.5+5.*flare)*ripple-(3.+18.*flare)*wind+4.*sweep);
  q.x+=arm*(shoulder*2.6-.9*wind);
  q.y+=arm*(2.1*shoulder+2.5*neck.y);
  float invZ=.407+.017*head+.022*chest+.028*skirt*flare+.019*arm+.022*tress*side;
  q-=eye*(invZ-anchor);
  sheen=.052*tress*(wind+wave*.5)+.019*skirt*ripple+.021*chest*breath;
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
  if(m.g<.001)discard;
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
  const figure=pass('Portrait',personVert,'#define PERSON\n'+eyes+layerFrag);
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

  const actor=mesh(1430,316,1190,2284,7);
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
      uniforms[name]=gl.getUniformLocation(p.program,name);
    }
    for(const [i,name] of ['paint','cut','fill','depthField'].entries()){
      if(uniforms[name])gl.uniform1i(uniforms[name],i);
    }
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
    actor();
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
