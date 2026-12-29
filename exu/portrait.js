const emberDynamics="// All phases close on the 1056 s clock, including late joins and wake from sleep.\nfloat turns(float t) { return t*0.005949986086; }\nfloat beat(float t, float count, float first) {\n    return (fract((t-first)*(count/1056.0)+0.5)-0.5)*(1056.0/count);\n}\nfloat swellAt(float d, float rise, float fall) {\n    return smoothstep(-rise,0.0,d)*(1.0-smoothstep(0.0,fall,d));\n}\nfloat surgeAt(float t) { return swellAt(beat(t,2.0,18.0),2.1,5.2); }\nfloat wingAt(float t) { return beat(t+3.4*sin(7.0*turns(t-18.0)),19.0,18.0); }\nfloat gustAt(float t) {\n    float a=turns(t);\n    float d=beat(t+1.54*sin(19.0*a)+0.62*sin(33.0*a),23.0,4.7);\n    float gust=swellAt(d,1.35,3.5);\n    float breeze=0.26+0.11*sin(31.0*a)+0.083*sin(73.0*a+1.4)+0.07*sin(13.0*a-1.6);\n    return mix(breeze,1.0,max(gust,surgeAt(t)));\n}\nfloat exhaleAt(float t) { return swellAt(beat(t+2.3*sin(11.0*turns(t)),21.0,7.8),2.1,3.8); }\nfloat tiltAt(float t) {\n    return swellAt(beat(t+1.1*sin(17.0*turns(t)),41.0,5.8),2.5,4.3)*cos(18.0*turns(t));\n}\nfloat relaxAt(float t) { return swellAt(beat(t+3.8*sin(9.0*turns(t)),17.0,11.1),1.4,3.2); }\nfloat smileAt(float t) { return 0.58*swellAt(beat(t+5.5*sin(7.0*turns(t-9.0)),11.0,9.0),1.5,2.8); }\nfloat flareAt(float t) {\n    float arc=swellAt(beat(t+0.84*sin(39.0*turns(t)),76.0,3.5),0.76,1.7);\n    float crest=swellAt(beat(t,7.0,18.0),1.25,3.0);\n    return 0.34*arc+0.79*crest+0.43*surgeAt(t);\n}\nvec2 spinAt(vec2 bearing,float t) {\n    float a=turns(t);\n    float d=beat(t+2.8*sin(11.0*a),19.0,5.2);\n    float angle=0.17*sin(61.0*a)+0.20*sin(29.0*a)+1.68*smoothstep(-1.8,1.8,d)-1.68*smoothstep(2.0,22.5,d);\n    return cos(angle)*bearing+sin(angle)*vec2(-bearing.y,bearing.x);\n}\nvec2 ringDrift(vec2 r,float t) {\n    float a=turns(t);\n    return vec2(2.8*sin(83.0*a),4.8*sin(129.0*a)+r.x*0.023*sin(69.0*a)-4.0*flareAt(t));\n}\nvec2 haloPlane(vec2 px) {\n    vec2 r=px-vec2(2131.5,559.0);\n    return vec2(r.x,r.y-0.076*r.x)/vec2(184.5,70.5);\n}\nvec2 haloUV(vec2 plane, vec2 spin) {\n    return vec2(0.5)+0.426*vec2(dot(plane,spin),dot(plane,vec2(-spin.y,spin.x)));\n}\nfloat haloCoverage(vec2 plane) {\n    return 0.22*(1.0-smoothstep(1.0,1.24,length(plane)));\n}\nvec3 haloLight(vec2 plane,vec3 paint,vec2 spin,float t) {\n    float r=length(plane);\n    vec2 p=plane/max(0.01,r);\n    float x=dot(p,spin),y=dot(p,vec2(-spin.y,spin.x));\n    float beam=pow(max(0.0,x),16.0)+0.56*pow(max(0.0,0.82*y-0.572*x),28.0);\n    float glint=pow(max(0.0,x*0.78-y*0.626),42.0);\n    float pulse=0.5+0.5*sin(turns(t)*144.0+0.45*sin(turns(t)*41.0));\n    float flame=flareAt(t);\n    vec3 ice=vec3(0.56,0.81,1.0);\n    float d=abs(r-1.0);\n    float edge=1.0-smoothstep(0.009,0.058,d);\n    float outside=r-1.071-0.021*y;\n    float arc=exp2(-outside*outside*5500.0)*(beam+glint);\n    vec3 ink=paint*(1.0-smoothstep(0.10,0.20,d));\n    float aura=(0.024*exp2(-d*d*20.0)+0.105*exp2(-d*d*235.0))*(1.0-smoothstep(0.25,0.42,d));\n    vec3 core=max(ice*edge*0.73,ink*(0.78+0.25*pulse+1.8*beam+flame));\n    return core+ice*(aura*(0.88+0.34*pulse+2.3*beam+2.6*flame)+arc*0.92);\n}\n\nvec2 hotEmber(float t) {\n    float u=fract(t*(67.0/1056.0)+0.18);\n    return vec2(648.0+2960.0*u,2030.0-820.0*u+145.0*sin(6.2831853*u+turns(t)*24.0));\n}\nvec3 rimColor(vec2 px,float t,vec2 bearing) {\n    float a=turns(t);\n    vec2 spin=spinAt(bearing,t);\n    float wave=0.07*sin(a*487.0)+0.036*sin(a*883.0+0.011*px.x)+0.024*sin(a*1557.0);\n    float glow=smoothstep(780.0,1190.0,px.y)+0.44*smoothstep(1620.0,2240.0,px.y);\n    vec2 nearLight=(px-hotEmber(t))/vec2(196.0,166.0);\n    float trace=exp2(-dot(nearLight,nearLight));\n    float fire=glow*(wave-0.033+0.18*gustAt(t)+0.35*surgeAt(t))+0.54*trace;\n    float crown=1.0-smoothstep(742.0,934.0,px.y);\n    float shoulder=smoothstep(1090.0,1210.0,px.y)*(1.0-smoothstep(1220.0,1330.0,px.y));\n    float along=px.x-2110.0-186.0*spin.x;\n    float cool=(crown+0.48*shoulder)*(0.018+0.123*exp2(-along*along*0.000045)+0.19*flareAt(t));\n    return vec3(fire,0.57*fire,0.21*fire)+cool*vec3(0.09,0.58,1.0);\n}\nvec3 reflectLight(vec3 paint,vec3 light) {\n    float edge=smoothstep(0.018,0.26,max(paint.r,paint.b));\n    return max(vec3(0.0),paint+light*(paint*0.82+0.016+0.11*edge));\n}\nvec4 airFlow(float t) {\n    float a=turns(t);\n    float gust=gustAt(t-0.78);\n    float low=0.45*sin(19.0*a)+0.55*sin(9.0*a+1.6);\n    float high=0.56*sin(71.0*a)+0.44*sin(43.0*a-0.5);\n    return vec4(low,high,gust,0.068*sin(a*381.0)+0.051*sin(a*626.0)+0.13*gust+0.35*surgeAt(t));\n}\nvec2 smokyAir(vec2 p,vec4 flow,float t) {\n    float banks=smoothstep(550.0,1440.0,abs(p.x-2090.0));\n    float air=smoothstep(870.0,2100.0,p.y);\n    float ground=smoothstep(2180.0,2510.0,p.y);\n    float up=turns(t);\n    float curl=sin(p.x*0.007+p.y*0.005+67.0*up+flow.y);\n    float roll=sin(p.y*0.009-p.x*0.003+29.0*up+curl*0.58);\n    float heat=sin(p.y*0.05+p.x*0.028+up*678.0+curl);\n    vec2 slip=vec2(-42.0*flow.z+18.0*flow.x+26.0*roll,20.0*flow.z+19.0*flow.y+21.0*curl);\n    return p+air*(0.16+0.84*banks)*slip+ground*vec2(2.1*heat,1.2*curl);\n}\nvec3 smokeColor(vec2 p,vec3 paint,vec3 haze,vec4 flow) {\n    float bank=smoothstep(890.0,1800.0,abs(p.x-2070.0))*smoothstep(1080.0,1920.0,p.y);\n    float low=smoothstep(1330.0,2560.0,p.y);\n    float weight=bank*(0.19+0.09*flow.y+0.16*flow.z);\n    vec3 base=mix(paint,haze,weight);\n    return base*(vec3(1.0)+vec3(1.0,0.63,0.22)*(flow.w*low+0.052*bank*flow.x));\n}\n\nvec2 capeWind(float seconds) {\n    float gust = gustAt(seconds - 0.31);\n    float rebound = gustAt(seconds - 0.79);\n    return vec2(gust, gust - rebound);\n}\n\nvec2 capeFold(vec2 px, float phase, vec2 wind) {\n    float reach = smoothstep(2678.0, 2900.0, px.x) * (1.0 - smoothstep(3180.0, 3380.0, px.x));\n    float hem = 1960.0 + 146.0 * smoothstep(2850.0, 3200.0, px.x);\n    float fall = smoothstep(1490.0, 1680.0, px.y) * (1.0 - smoothstep(hem, hem + 235.0, px.y));\n    vec2 along = vec2(0.8660254, 0.5);\n    vec2 normal = vec2(-along.y, along.x);\n    vec2 r = px - vec2(2600.0, 1780.0);\n    float s = max(0.0, dot(r, along));\n    float across = dot(r, normal);\n    float p = phase - 0.0038*s + 0.00065*across;\n    float q = 1.75*phase - 0.0074*s - 0.0024*across + 0.8;\n    float swell = 0.054 + 0.033*wind.x;\n    float curl = 0.010 + 0.009*wind.x;\n    float wave = swell*sin(p) + curl*sin(q) - 0.022*wind.x - 0.023*wind.y;\n    float slope = wave - s*(0.0038*swell*cos(p) + 0.0074*curl*cos(q));\n    float pull = 0.32*across*slope + 0.5*s*wave*wave;\n    return reach*fall*(normal*(s*wave) - along*pull);\n}\n\nfloat capePhase(float seconds) {\n    float t = seconds*0.005949986086;\n    return 528.0*t + 0.52*sin(93.0*t) + 0.27*sin(177.0*t);\n}\n\nvec2 capeOffset(vec2 px, float seconds) {\n    if (px.x \u003c= 2678.0 || px.x \u003e= 3380.0 || px.y \u003c= 1490.0 || px.y \u003e= 2341.0) return vec2(0.0);\n    return capeFold(px, capePhase(seconds), capeWind(seconds));\n}\n\n// The translucent gold hem is painted on both the actor and the background.\nvec2 capePlate(vec2 px, float seconds) {\n    if (px.x \u003c= 2678.0 || px.x \u003e= 3380.0 || px.y \u003c= 1490.0 || px.y \u003e= 2341.0) return px;\n    float phase = capePhase(seconds);\n    vec2 wind = capeWind(seconds);\n    vec2 first = px - capeFold(px, phase, wind);\n    vec2 second = px - capeFold(first, phase, wind);\n    vec2 third = px - capeFold(second, phase, wind);\n    vec2 delta = third - second;\n    vec2 decay = second - first - delta;\n    float tail = dot(delta,decay) / max(0.00001,dot(decay,decay));\n    return third + clamp(tail,-0.45,1.0)*delta;\n}\n\nvec2 lockBend(vec2 px, vec2 root, vec2 span, float width, float phase, float arc) {\n    vec2 r = px - root;\n    float reach = dot(r,span) / dot(span,span);\n    float across = abs(r.y - r.x*(span.y/span.x));\n    float weight = smoothstep(0.05,1.0,reach) * (1.0-smoothstep(0.0,width,across));\n    float swing = phase - 1.25*reach;\n    return (1.0-smoothstep(1.0,1.62,reach))*weight*arc*vec2(0.43*cos(swing),sin(swing));\n}\n\nvec2 emberLocks(vec2 px, float seconds, float t) {\n    float front = 1.0-smoothstep(1798.0,1918.0,px.x);\n    float back = smoothstep(2100.0,2364.0,px.x);\n    float tips = smoothstep(794.0,934.0,px.y)*(1.0-smoothstep(1163.0,1262.0,px.y));\n    float reach = (0.66*front + back)*tips;\n    float lag = (px.x-2180.0)*0.0047 + (px.y-1010.0)*0.0052;\n    float gust = gustAt(seconds-0.08-0.19*reach);\n    float wind = 497.0*t + 0.63*sin(113.0*t) - lag;\n    float curl = 841.0*t + 0.55*sin(132.0*t) - 1.76*lag;\n    vec2 sweep = vec2(6.0+12.0*gust, -3.0-8.0*gust);\n    sweep += (0.73+0.41*gust)*vec2(9.0*cos(wind)+2.0*cos(curl),17.0*sin(wind)+4.4*sin(curl));\n    vec2 bends = vec2(0.0);\n    if (px.x \u003c 1918.0) {\n        bends += lockBend(px,vec2(1910.0,851.0),vec2(-85.0,23.0),46.0,605.0*t+0.4,5.6);\n        bends += lockBend(px,vec2(1900.0,962.0),vec2(-86.0,34.0),42.0,573.0*t,4.5);\n        bends += lockBend(px,vec2(1900.0,988.0),vec2(-87.0,59.0),43.0,643.0*t+0.7,5.7);\n        bends += lockBend(px,vec2(1906.0,1034.0),vec2(-126.0,76.0),50.0,567.0*t+1.5,6.4);\n        bends += lockBend(px,vec2(1908.0,1102.0),vec2(-134.0,54.0),46.0,657.0*t+1.9,5.3);\n        bends += lockBend(px,vec2(1908.0,1140.0),vec2(-84.0,67.0),48.0,593.0*t+2.2,5.8);\n    }\n    if (px.x \u003e 2100.0) {\n        bends += lockBend(px,vec2(2229.0,883.0),vec2(98.0,52.0),53.0,617.0*t+1.4,6.6);\n        bends += lockBend(px,vec2(2240.0,931.0),vec2(106.0,51.0),48.0,557.0*t+0.5,6.0);\n        bends += lockBend(px,vec2(2252.0,974.0),vec2(103.0,51.0),42.0,695.0*t+2.3,5.8);\n        bends += lockBend(px,vec2(2248.0,991.0),vec2(162.0,66.0),49.0,539.0*t+0.9,7.9);\n        bends += lockBend(px,vec2(2240.0,1068.0),vec2(166.0,89.0),58.0,633.0*t+1.3,7.2);\n        bends += lockBend(px,vec2(2219.0,1092.0),vec2(155.0,80.0),45.0,597.0*t+2.1,4.9);\n        bends += lockBend(px,vec2(2197.0,1119.0),vec2(160.0,74.0),45.0,667.0*t+2.6,5.1);\n        bends += lockBend(px,vec2(2182.0,1132.0),vec2(99.0,73.0),40.0,553.0*t+2.8,3.9);\n    }\n    return reach*sweep + tips*(0.65+0.48*gust)*bends;\n}\n\nvec2 emberGrip(vec2 px, float layer, float seconds, float breath) {\n    if (layer == 2.0) {\n        float relax = relaxAt(seconds);\n        float wrist = smoothstep(1778.0,1926.0,px.x)*(1.0-smoothstep(1430.0,1500.0,px.y));\n        float fingers = smoothstep(1880.0,2022.0,px.x);\n        float index = 1.0-smoothstep(1274.0,1308.0,px.y);\n        float pinky = smoothstep(1330.0,1370.0,px.y);\n        vec2 r = px-vec2(1778.0,1494.0);\n        vec2 palm = (0.020*relax-0.006*breath)*vec2(-r.y,r.x);\n        vec2 curl = fingers*relax*vec2(-3.0-2.8*index, 2.8*index-3.2*pinky);\n        return wrist*(palm+curl);\n    }\n    if (layer == 3.0) {\n        float relax = relaxAt(seconds-0.23);\n        float wrist = 1.0-smoothstep(1820.0,1930.0,px.x);\n        float fingers = smoothstep(1910.0,2006.0,px.y);\n        float spread = smoothstep(1726.0,1840.0,px.x);\n        vec2 r = px-vec2(1940.0,1884.0);\n        vec2 palm = (0.004*breath-0.017*relax)*vec2(-r.y,r.x);\n        vec2 curl = fingers*relax*vec2(4.8-8.4*spread,1.6+2.0*spread);\n        return wrist*(palm+curl);\n    }\n    return vec2(0.0);\n}\n\nvec2 emberSway(vec2 px, float layer, float seconds) {\n    if (layer == 1.0 || px.y \u003e= 2060.0 || px.x \u003e= 2678.0) return vec2(0.0);\n    float t = seconds*0.005949986086;\n    float exhale = exhaleAt(seconds);\n    float breath = sin(219.0*t+0.39*sin(41.0*t)+0.17*sin(77.0*t)) + 0.12*sin(438.0*t-0.7) - 0.69*exhale;\n    float lean = sin(131.0*t+0.42*sin(37.0*t)) + 0.24*sin(73.0*t+0.8);\n    float support = (1.0-smoothstep(1260.0,1995.0,px.y))*(1.0-smoothstep(2390.0,2678.0,px.x));\n    float ribs = smoothstep(1210.0,1460.0,px.y);\n    vec2 offset = vec2(7.1*lean-2.4*breath,-9.8*breath);\n    offset.x += ribs*(px.x-2040.0)*0.014*breath;\n    if (px.y \u003c 1300.0) {\n        float tilt = 0.020*sin(131.0*t-0.31)+0.011*sin(219.0*t-0.77)+0.037*tiltAt(seconds)-0.009*exhale;\n        vec2 neck = px-vec2(2074.0,1206.0);\n        vec2 turn = (cos(tilt)-1.0)*neck + sin(tilt)*vec2(-neck.y,neck.x);\n        offset += (1.0-smoothstep(1158.0,1300.0,px.y))*turn;\n        if (px.y \u003c 1262.0 \u0026\u0026 (px.x \u003c 1918.0 || px.x \u003e 2100.0)) offset += emberLocks(px,seconds,t);\n    }\n    if (px.y \u003e 1260.0) {\n        float shoulder = smoothstep(1260.0,1400.0,px.y)*(1.0-smoothstep(1550.0,1800.0,px.y));\n        float sleeve = smoothstep(2130.0,2350.0,px.x) - 0.58*(1.0-smoothstep(1645.0,1780.0,px.x));\n        float fold = sin(481.0*t-0.009*(px.y-1420.0)+0.43*sin(83.0*t));\n        offset += shoulder*sleeve*vec2(2.8*fold+2.1*exhale,2.4*fold-2.0*breath);\n    }\n    return support*offset + emberGrip(px,layer,seconds,breath);\n}\n\nstruct Spark {\n    vec2 center;\n    vec2 axis;\n    vec3 brush;\n    vec3 tint;\n};\n\n// Source-space centers and sampling radii from the supplied 4096 \u00d7 2652 painting.\nvec3 silverBrush(float pick) {\n    if (pick\u003c0.19) return vec3(2246.5,267.5,14.0);\n    if (pick\u003c0.33) return vec3(2170.5,408.5,7.0);\n    if (pick\u003c0.50) return vec3(2241.5,441.5,13.0);\n    if (pick\u003c0.64) return vec3(2036.5,411.5,7.5);\n    if (pick\u003c0.83) return vec3(2063.5,588.5,9.5);\n    return vec3(2185.5,473.5,9.0);\n}\nvec3 coalBrush(float pick) {\n    if (pick\u003c0.14) return vec3(3484.5,2523.5,59.0);\n    if (pick\u003c0.27) return vec3(3797.5,2016.5,30.0);\n    if (pick\u003c0.40) return vec3(3573.5,1628.5,15.0);\n    if (pick\u003c0.54) return vec3(3796.5,1535.5,27.0);\n    if (pick\u003c0.65) return vec3(3645.5,1699.5,14.0);\n    if (pick\u003c0.79) return vec3(3402.5,1892.5,17.5);\n    if (pick\u003c0.92) return vec3(3596.5,2230.5,20.5);\n    return vec3(4031.5,2275.5,29.0);\n}\n\nSpark cinder(float id,float t) {\n    float a=fract(0.75487766*id+0.37), b=fract(0.5698403*id+0.64);\n    float c=fract(0.438579*id*id+0.28);\n    bool silver=id\u003c38.0;\n    float age=fract(t*((silver ? 249.0 : 152.0)+floor(98.0*c))/1056.0+a);\n    float phase=turns(t);\n    float gust=gustAt(t);\n    float alive=smoothstep(0.0,0.085,age)*(1.0-smoothstep(0.60,1.0,age));\n    float sweep=age*(0.72+0.52*age+0.12*gust);\n    float lift=sin(phase*413.0-2.5*age+6.28*c);\n    float flutter=sin(phase*217.0+id+age*5.0);\n    float pick=fract(id*0.318309886+0.36*c);\n    float angle,radius;\n    Spark s;\n    if(silver) {\n        float theta=6.2831853*b+0.56*age+0.92*sin(11.0*phase+id);\n        vec2 radial=vec2(cos(theta),sin(theta));\n        vec2 ring=vec2(184.5,70.5)*radial;\n        s.center=vec2(2131.5,559.0)+ring+vec2(0.0,0.076*ring.x)+ringDrift(ring,t);\n        s.center+=sweep*vec2(50.0+114.0*c+72.0*radial.x+24.0*flutter+85.0*gust,-182.0-250.0*b+20.0*lift);\n        angle=id+age*(5.0*b-2.5)+0.32*flutter;\n        radius=3.6+11.0*c*c;\n        s.brush=silverBrush(pick);\n        float burst=swellAt(beat(t-1.7*age,62.0,3.3),0.51,1.58);\n        s.tint=vec3(0.64+0.30*b,0.81+0.16*c,1.0)*(0.38+0.81*c+0.76*burst+0.5*flareAt(t));\n    } else {\n        float band=fract(id*0.33217+0.15);\n        float x=80.0+3020.0*b,y=1570.0+1230.0*c;\n        if(band\u003e0.64){ x=2170.0+670.0*c; y=1440.0+890.0*b; }\n        s.center=vec2(x,y)+sweep*vec2(626.0+590.0*c+157.0*gust,-250.0-448.0*band);\n        s.center.y+=age*(40.0*lift-64.0*gust);\n        angle=0.22+0.54*flutter+0.40*(c-0.5);\n        radius=3.4+17.0*pow(fract(1.73*c+0.23*b),3.0);\n        s.brush=coalBrush(pick);\n        if(id\u003e=165.0) {\n            float u=fract(t*(67.0/1056.0)+0.18);\n            float child=id-165.0;\n            float split=smoothstep(0.51,0.86,u);\n            s.center=hotEmber(t)+split*vec2(330.0*b-54.0,-290.0*c+147.0*lift);\n            alive=smoothstep(0.0,0.14,u)*(1.0-smoothstep(0.77,1.0,u));\n            if(child\u003e0.5)alive*=smoothstep(0.0,0.39,split);\n            radius=child\u003c0.5 ? 28.0-16.0*split : 3.0+7.0*c;\n            age=u;\n        } else if(id\u003e=152.0) {\n            s.center=vec2(4400.0*age-110.0,2540.0-1010.0*age-730.0*c+88.0*flutter);\n            radius*=1.55;\n            alive*=0.54;\n        }\n        s.tint=mix(vec3(1.0,1.23,1.04),vec3(0.73,0.24,0.095),age)*(0.63+1.03*b+0.34*gust);\n    }\n    s.axis=vec2(cos(angle),sin(angle))*radius*(0.91+0.12*flutter);\n    s.tint*=alive*(0.81+0.19*flutter);\n    return s;\n}\n\nvec3 sparkLight(vec2 q,vec3 paint,vec3 tint) {\n    float edge=1.0-smoothstep(0.74,0.99,max(abs(q.x),abs(q.y)));\n    return max(paint-vec3(0.006),vec3(0.0))*tint*edge;\n}\nfloat attachedCoal(float alpha) {\n    return clamp((1.0-alpha)*(255.0/127.0),0.0,1.0);\n}\n\nstruct Coal { vec2 point; vec3 tint; };\nCoal driftCoal(vec2 center,vec2 localUV,float id,float t) {\n    float seed=fract(0.75487766*id+0.29);\n    float depth=fract(0.5698403*id+0.64);\n    float route=fract(0.438579*id*id+0.28);\n    float phase=turns(t);\n    float age=fract(t*(69.0+floor(118.0*depth))/1056.0+seed+0.056*sin(phase*41.0+id));\n    float gust=gustAt(t);\n    float speed=(0.55+0.45*smoothstep(900.0,2380.0,center.y))*(480.0+370.0*route);\n    float travel=age*(0.52+0.48*age)+0.074*gust;\n    float lift=sin(phase*117.0+id+2.0*age);\n    float flutter=sin(phase*249.0+id+age*5.0);\n    float angle=0.17*flutter+0.34*(age-0.5);\n    vec2 turn=cos(angle)*localUV+sin(angle)*vec2(-localUV.y,localUV.x);\n    float start=mix(0.16,0.74,smoothstep(80.0,3980.0,center.x));\n    float x=speed*(travel-start)+38.0*sin(phase*29.0+id);\n    float y=-speed*(0.36+0.47*depth)*(age-0.29)+lift*24.0-31.0*gust+53.0*sin(phase*17.0+seed*5.0);\n    Coal k;\n    k.point=center+turn+vec2(x,y);\n    float alive=smoothstep(0.0,0.13,age)*(1.0-smoothstep(0.77,1.0,age));\n    k.tint=mix(vec3(1.05,1.18,1.06),vec3(0.85,0.47,0.28),age*age)*alive*(0.96+0.12*flutter);\n    return k;\n}\n\nstruct WingTile { vec4 box; vec2 atlas; float angle; float delay; };\nWingTile wingTile(vec4 box,vec2 atlas,float angle,float delay) {\n    WingTile tile;\n    tile.box=box;\n    tile.atlas=atlas;\n    tile.angle=angle;\n    tile.delay=delay;\n    return tile;\n}\nWingTile wingBlade(int i) {\n    if(i==0) return wingTile(vec4(890.,1090.,980.,530.),vec2(1544.,488.),0.216,0.16);\n    if(i==1) return wingTile(vec4(1410.,1220.,450.,360.),vec2(3496.,944.),0.313,0.00);\n    if(i==2) return wingTile(vec4(1050.,1400.,818.,284.),vec2(264.,656.),0.028,0.33);\n    if(i==3) return wingTile(vec4(1300.,1510.,540.,310.),vec2(2552.,824.),-0.092,0.46);\n    if(i==4) return wingTile(vec4(1350.,1550.,525.,456.),vec2(3504.,464.),-0.173,0.57);\n    if(i==5) return wingTile(vec4(2210.,1010.,806.,590.),vec2(1608.,1624.),0.344,0.08);\n    if(i==6) return wingTile(vec4(2380.,1000.,1028.,610.),vec2(16.,16.),0.264,0.23);\n    if(i==7) return wingTile(vec4(2250.,1410.,884.,380.),vec2(1696.,16.),-0.045,0.39);\n    return wingTile(vec4(2248.,1500.,924.,420.),vec2(2720.,16.),-0.163,0.55);\n}\n\n// The z component selects the blade that emits each glow and loose chip.\nvec3 wingEdge(int i) {\n    switch(i) {\n        case  0: return vec3(1190.,1330.,0.);\n        case  1: return vec3(1320.,1390.,0.);\n        case  2: return vec3(1480.,1462.,0.);\n        case  3: return vec3(1390.,1550.,2.);\n        case  4: return vec3(1560.,1581.,2.);\n        case  5: return vec3(1540.,1687.,3.);\n        case  6: return vec3(1560.,1820.,4.);\n        case  7: return vec3(1620.,1387.,1.);\n        case  8: return vec3(2460.,1440.,5.);\n        case  9: return vec3(2590.,1338.,5.);\n        case 10: return vec3(2740.,1282.,5.);\n        case 11: return vec3(2660.,1461.,6.);\n        case 12: return vec3(2820.,1398.,6.);\n        case 13: return vec3(2900.,1345.,6.);\n        case 14: return vec3(3060.,1242.,6.);\n        case 15: return vec3(2610.,1591.,7.);\n        case 16: return vec3(2740.,1555.,7.);\n        default: return vec3(2900.,1535.,7.);\n    }\n}\n\n// Two rib vertices in Ember's fitted mesh have only breath and shoulder weights.\nvec2 ribPoint(float side,float t,vec2 drive) {\n    vec2 p=vec2(side\u003c0.0 ? 1957.13306 : 2152.84644,1507.45264);\n    vec4 weights=side\u003c0.0 ? vec4(-0.12116,-3.27907,2.73090,-6.86038)\n                          : vec4(0.76403,-3.35213,4.98311,-9.20453);\n    return p+emberSway(p,0.0,t)+weights.xy*drive.x+weights.zw*drive.y;\n}\n\nvec2 bladePosition(WingTile blade,vec2 pixel,float t,vec2 drive) {\n    float side=sign(blade.box.x-2048.0);\n    vec2 root=vec2(side\u003c0.0 ? 1957.13306 : 2152.84644,1507.45264);\n    vec2 hinge=ribPoint(side,t,drive);\n    vec2 axis=side*(hinge-ribPoint(-side,t,drive));\n    float roll=axis.y/max(110.0,axis.x);\n    float phase=turns(t-blade.delay);\n    float d=wingAt(t)-blade.delay;\n    float open=swellAt(d,1.25,2.73)-0.073*swellAt(d+1.34,0.65,0.51)\n               -0.046*swellAt(d-2.86,0.58,0.88);\n    float wave=sin(phase*219.0+0.39*sin(41.0*phase)+0.17*sin(77.0*phase)-0.4);\n    float breeze=sin(phase*146.0+side*0.44)+0.41*sin(phase*339.0+blade.angle*6.0);\n    float pitch=roll-side*(blade.angle*open+0.016*wave+0.010*breeze);\n    float folded=0.722+0.007*side;\n    float yaw=folded-(blade.angle\u003c -0.15 ? 0.055 : 0.0)-0.64*open-0.026*wave-0.013*breeze;\n    vec2 r=pixel-root;\n    r.x/=cos(folded);\n    vec2 fan=cos(pitch)*r+sin(pitch)*vec2(-r.y,r.x);\n    return hinge+vec2(fan.x*cos(yaw),fan.y);\n}\n\nstruct WingMark { vec2 point; vec2 donor; vec3 tint; float kind; };\nWingMark wingMark(int instance,vec2 q,float t,vec2 drive) {\n    WingMark f;\n    vec3 edge=wingEdge(instance%18);\n    int index=instance\u003c9 ? instance : int(edge.z);\n    WingTile blade=wingBlade(index);\n    float phase=turns(t);\n    float flare=swellAt(wingAt(t)-blade.delay,1.48,3.15);\n    if(instance\u003c9) {\n        vec2 uv=0.5*(q+1.0)*blade.box.zw;\n        f.point=bladePosition(blade,blade.box.xy+uv,t,drive);\n        f.donor=blade.atlas+uv;\n        f.kind=0.0;\n        f.tint=vec3(1.0)+vec3(0.085,0.13,0.16)*flare;\n        return f;\n    }\n    float side=sign(edge.x-2070.0);\n    float reach=abs(edge.x-2070.0)/1100.0;\n    float pulse=sin(phase*263.0-5.0*reach+0.7*side);\n    if(instance\u003c27) {\n        f.point=bladePosition(blade,edge.xy,t,drive)+q*(120.0+28.0*pulse+64.0*flare);\n        f.donor=vec2(0.0);\n        f.kind=1.0;\n        f.tint=vec3(0.58,0.83,1.0)*(0.054+0.038*pulse+0.054*flareAt(t)+0.26*flare);\n        return f;\n    }\n    float id=float(instance);\n    float noise=fract(0.438579*id*id+0.28);\n    float seed=fract(0.5698403*id+0.64);\n    float cycles=215.0+floor(139.0*seed);\n    float age=fract(t*(cycles/1056.0)+fract(0.75487766*id));\n    float birth=t-age*(1056.0/cycles);\n    float alive=smoothstep(0.0,0.075,age)*(1.0-smoothstep(0.44,1.0,age));\n    float gust=gustAt(t);\n    float tumble=sin(phase*341.0+id+3.0*age);\n    float angle=phase*(107.0+floor(164.0*noise))+id+1.3*tumble;\n    vec2 offset=cos(angle)*q+sin(angle)*vec2(-q.y,q.x);\n    vec3 mark=silverBrush(fract(seed+0.73*noise));\n    float radius=(5.5+13.5*noise)*(1.0+0.42*flare-0.28*age);\n    float drift=age*(0.44+0.56*age);\n    vec2 lift=vec2((102.0+370.0*seed+123.0*gust)*drift+side*age*(146.0+65.0*tumble),\n                   -age*(122.0+275.0*noise+44.0*tumble));\n    f.point=bladePosition(blade,edge.xy,birth,drive)+lift+offset*radius;\n    f.donor=mark.xy+q*mark.z;\n    f.kind=2.0;\n    f.tint=mix(vec3(1.0,0.94,0.82),vec3(0.58,0.81,1.0),age)\n           *alive*(0.28+0.58*seed+0.85*flare)*(0.72+0.28*tumble);\n    return f;\n}\nvec3 wingLight(vec2 q,vec3 paint,vec3 tint,float kind) {\n    if(kind\u003c0.5) return paint*tint;\n    if(kind\u003c1.5) return 0.16*tint*exp2(-5.9*dot(q,q));\n    return sparkLight(q,paint,tint);\n}\n";
function bindPortrait(fit, {gl,tex,assets,object,buffer,attrib,program,texture,upload,sampler}) {
  const bytes=text=>Uint8Array.fromBase64 ? Uint8Array.fromBase64(text) : Uint8Array.from(atob(text),c=>c.charCodeAt(0));
  const vertices=new Float32Array(bytes(fit.mesh).buffer);
  const indices=new Uint32Array(bytes(fit.triangles).buffer);
  const [W,H]=fit.size;
  if(fit.version!==1 || vertices.length%24 || fit.counts.reduce((a,b)=>a+b,0)!==indices.length ||
      indices.some(i=>i>=vertices.length/24) || assets.cuts.width!==W || assets.cuts.height!==H)
    throw Error('Incomplete portrait geometry.');
  const geometry=object('VertexArray');
  gl.bindVertexArray(geometry);
  buffer(gl.ARRAY_BUFFER,vertices);
  for(let i=0;i<6;i++) attrib(i,4,gl.FLOAT,96,i*16);
  buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  gl.bindVertexArray(null);
  const cut=texture();
  upload(cut,assets.cuts,true);
  const control=texture();
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,fit.field[2],fit.field[3],0,gl.RGBA,gl.UNSIGNED_BYTE,bytes(fit.muscles));
  const iris=fit.eyePlanes?texture():tex.actor;
  if(fit.eyePlanes){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,fit.field[2],2*fit.field[3],0,gl.RGBA,gl.UNSIGNED_BYTE,bytes(fit.eyePlanes));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  }
  const ring=fit.haloMap?texture():null;
  if(ring){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes(fit.haloMap));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  }
  const wind=ring ? emberDynamics+'\nuniform vec3 halo;\n' : '';
  let coalGeometry;
  if(ring){
    coalGeometry=object('VertexArray');
    gl.bindVertexArray(coalGeometry);
    buffer(gl.ARRAY_BUFFER,new Float32Array(fit.emberRegions.flat()));
    attrib(0,4,gl.FLOAT,16,0,1);
    gl.bindVertexArray(null);
  }
  const coals=ring && program('Painted embers',`
    ${wind}
    layout(location=0) in vec4 box;
    uniform vec2 size, travel;
    uniform float zoom;
    out vec2 donor;
    out vec3 gain;
    void main(){
      vec2 center=box.xy+.5*box.zw;
      vec2 offset=(vec2(gl_VertexID & 1,gl_VertexID >> 1)-.5)*box.zw;
      Coal k=driftCoal(center,offset,float(gl_InstanceID),halo.z);
      gl_Position=vec4((k.point-.5*size-.56*travel)*zoom/size*vec2(2.,-2.),0.,1.);
      donor=(center+offset)/size;
      gain=k.tint;
    }`,`
    ${wind}
    uniform sampler2D plateMap;
    in vec2 donor;
    in vec3 gain;
    out vec4 result;
    void main(){
      result=vec4(texture(plateMap,donor).rgb*gain,0.);
    }`);
  const wings=ring && program('Painted wings',`
    ${wind}
    uniform vec2 size, travel, drive;
    uniform float zoom;
    flat out float kind;
    out vec2 donor;
    out vec3 tint;
    out vec2 local;
    void main(){
      vec2 q=vec2(gl_VertexID & 1,gl_VertexID >> 1)*2.-1.;
      local=q;
      WingMark f=wingMark(gl_InstanceID,q,halo.z,drive);
      gl_Position=vec4((f.point-.5*size-travel/.9867)*zoom/size*vec2(2.,-2.),0.,1.);
      kind=f.kind;
      donor=f.donor/size;
      tint=f.tint;
    }`,`
    in vec2 donor;
    ${wind}
    in vec3 tint;
    in vec2 local;
    flat in float kind;
    uniform sampler2D sourceMap, plateMap;
    out vec4 result;
    void main(){
      vec3 paint=kind<.5?texture(plateMap,donor).rgb:texture(sourceMap,donor,-.4).rgb;
      result=vec4(wingLight(local,paint,tint,kind),0.);
    }`);
  const sparks=ring && program('Ember sparks',`
    ${wind}
    uniform vec2 size, travel;
    uniform float zoom;
    out vec2 offset, donor;
    out vec3 gain;
    void main(){
      Spark s=cinder(float(gl_InstanceID),halo.z);
      offset=vec2(gl_VertexID & 1,gl_VertexID >> 1)*2.-1.;
      vec2 px=s.center+s.axis*offset.x+vec2(-s.axis.y,s.axis.x)*offset.y;
      gl_Position=vec4((px-.5*size-travel)*zoom/size*vec2(2.,-2.),0.,1.);
      donor=(s.brush.xy+offset*s.brush.z)/size;
      gain=s.tint;
    }`,`
    ${wind}
    uniform sampler2D sourceMap, emberMap;
    in vec2 offset, donor;
    in vec3 gain;
    out vec4 result;
    void main(){
      vec3 paint=texture(sourceMap,donor,-.45).rgb;
      if(donor.y>.4)paint=max(paint-texture(emberMap,donor,-.45).rgb,vec3(0.));
      result=vec4(sparkLight(offset,paint,gain),0.);
    }`);
  const actor=program('Portrait',`
    ${wind}
    layout(location=0) in vec4 point;
    layout(location=1) in vec4 headBreath;
    layout(location=2) in vec4 windChin;
    layout(location=3) in vec4 fringeShoulder;
    layout(location=4) in vec4 elbowWrist;
    layout(location=5) in vec4 springs;
    uniform vec2 size, travel;
    uniform float zoom;
    uniform vec4 movement, attention, acting, joints;
    out vec2 px;
    flat out int layer;
    ${ring ? 'out vec4 lighting;' : ''}
    void main(){
      px=point.xy;
      layer=int(point.w);
      vec4 a=clamp(vec4(movement.x+.46*attention.w,movement.z,
                       movement.y+.18*attention.w,acting.y+.3*attention.w),-1.,1.);
      vec4 b=clamp(joints/vec4(-.074,-.113,.12,.12),-1.,1.);
      vec2 q=px + mat2(headBreath.xy,headBreath.zw)*a.xy + mat2(windChin.xy,windChin.zw)*a.zw
        + mat2(fringeShoulder.xy,fringeShoulder.zw)*acting.wz
        + mat2(elbowWrist.xy,elbowWrist.zw)*b.xy + mat2(springs.xy,springs.zw)*b.zw;
      ${ring ? 'q+=emberSway(px,point.w,halo.z); if(layer==0)q+=capeOffset(px,halo.z); if(layer==1)q+=ringDrift(px-vec2(2131.5,559.),halo.z); lighting=vec4(rimColor(px,halo.z,halo.xy),smileAt(halo.z));' : ''}
      vec2 pos=(q-.5*size-travel/point.z)*zoom/size;
      gl_Position=vec4(pos*vec2(2.,-2.),0.,1.);
    }`, `
    ${wind}
    in vec2 px;
    uniform sampler2D haloMap, emberMap;
    uniform bool smileEyes;
    flat in int layer;
    ${ring ? 'in vec4 lighting;' : ''}
    out vec4 result;
    uniform vec2 size;
    uniform sampler2D actorMap, closedMap, sourceMap, cutMap, muscleMap, irisMap;
    uniform vec4 field, eyes[2], attention, acting, joints, mouth, facial;
    uniform vec2 angles, lipDir, irisTravel;
    uniform vec3 expression, lips;
    uniform bool localSmile;
    uniform int eyeCount;
    vec3 mouthColor(vec3 color,float lod) {
      vec2 r=(px-mouth.xy)/mouth.z;
      float strength=${ring ? 'max(expression.x,lighting.w)' : 'expression.x'};
      if(max(abs(r.x),abs(r.y))>3. || (strength==0. && lips.x==0.))return color;
      vec2 n=vec2(-lipDir.y,lipDir.x);
      mat2 axis=mat2(lipDir,n);
      vec2 q=r*axis;
      float fade=(1.-smoothstep(1.3,2.4,abs(q.x)))*(1.-smoothstep(.9,2.,abs(q.y)/facial.w));
      float smile=strength*facial.y;
      float stretch=clamp(1.+.46*max(0.,smile)+.2*min(0.,smile)+.3*lips.z-.27*lips.y,.78,1.6);
      float x=q.x/stretch;
      float arc=.53*smile*(.23-min(1.,x*x))+.15*acting.x*max(0.,smile)*x;
      if(localSmile){
        float line=.05-.11*q.x*q.x-.018*q.x;
        float distanceToLip=abs(q.y-line);
        fade=(1.-smoothstep(.99,1.23,abs(q.x)))*(1.-smoothstep(.16+.22*lips.x,.39+.30*lips.x,distanceToLip));
        x=q.x/(1.+.12*lips.z-.11*lips.y);
        arc=-(smileEyes?.18:.094)*smile*smoothstep(.05,.93,abs(q.x));
      }
      if(facial.z!=0.)fade*=1.-smoothstep(-.18,.96,q.x*facial.z);
      if(fade==0.)return color;
      float gap=max(0.,1.-x*x);
      float opening=fade*lips.x*(.85+.16*lips.y-.15*lips.z)*mix(gap,sqrt(gap),lips.y);
      if(localSmile)opening*=.58;
      float top=arc-.21*opening;
      float bottom=arc+.79*opening;
      vec2 donor=mouth.xy+mouth.z*axis*mix(q,vec2(x,q.y-clamp(q.y,top,bottom)),fade);
      vec3 rgb=textureLod(actorMap,donor/size,lod).rgb;
      float aa=.65*exp2(lod)/mouth.z;
      float inside=smoothstep(-aa,aa,min(q.y-top,bottom-q.y))*smoothstep(0.,2.*aa,opening);
      if(inside>0.){
        vec3 skin=textureLod(actorMap,(mouth.xy-n*(mouth.w+.52*mouth.z))/size,lod).rgb;
        vec3 ink=textureLod(actorMap,mouth.xy/size,lod).rgb;
        vec3 deep=min(ink,.6*skin)*vec3(.30,.13,.17)+skin*vec3(.12,.022,.04);
        rgb=mix(rgb,mix(deep,skin*vec3(.33,.078,.098),smoothstep(.40,.95,(q.y-top)/max(opening,aa))),inside);
      }
      return rgb;
    }
    void main(){
      vec2 uv=px/size;
      float lod=max(0.,log2(max(.5,max(length(dFdx(px)),length(dFdy(px))))));
      if(layer!=0){
        ${ring ? `
        if(layer==1){
          vec2 plane=haloPlane(px);
          vec2 spin=spinAt(halo.xy,halo.z);
          if(length(plane)>1.42){result=vec4(0.);return;}
          vec3 paint=textureLod(haloMap,haloUV(plane,spin),lod+.55).rgb;
          result=vec4(haloLight(plane,paint,spin,halo.z),haloCoverage(plane));
          return;
        }` : ''}
        float alpha=textureLod(cutMap,uv,lod)[layer-1];
        vec3 color=textureLod(sourceMap,uv,lod).rgb;
        ${ring ? 'color=reflectLight(color,lighting.xyz);' : ''}
        result=vec4(color*alpha,alpha);
        if(layer==3 && alpha>0. && alpha<.999){
          vec4 under=textureLod(actorMap,uv,lod);
          if(under.a>.92) result.rgb=clamp(color-(1.-alpha)*under.rgb,0.,alpha);
        }
        return;
      }
      vec4 color=textureLod(actorMap,uv,lod);
      ${ring ? 'color.a*=1.-attachedCoal(textureLod(emberMap,uv,lod).a);' : ''}
      vec2 local=(px-field.xy)/field.zw;
      if(eyeCount>0 && all(greaterThan(local,vec2(0.))) && all(lessThan(local,vec2(1.)))){
        int i=eyeCount>1 && px.x>.5*(eyes[0].x+eyes[1].x) ? 1 : 0;
        vec4 eye=eyes[i];
        vec2 along=vec2(cos(angles[i]),sin(angles[i]));
        vec2 n=vec2(-along.y,along.x);
        vec2 q=vec2(dot(px-eye.xy,along),dot(px-eye.xy,n))/eye.zw;
        float blink=attention.z;
        vec2 eyePx=px;
        if(smileEyes && expression.x>0.){
          float arch=1.-smoothstep(.16,1.16,abs(q.x));
          float cheeks=1.-smoothstep(.75,1.42,abs(q.y));
          float smile=expression.x*(1.-blink);
          float lift=facial.x>.5 ? .17 : .11;
          eyePx+=n*eye.w*smile*arch*cheeks*(lift+.19*clamp(q.y,-1.,1.));
          uv=eyePx/size;
          local=(eyePx-field.xy)/field.zw;
          color=textureLod(actorMap,uv,lod);
        }
        vec4 f=textureLod(muscleMap,local,0.);
        float closure=clamp(blink+(i==0?.09:-.09)*blink*(1.-blink),0.,1.);
        if(facial.x>.5){
          float wake=-(.58*joints.x/.065+.42*joints.y/.098);
          closure=1.-(1.-closure)*smoothstep(.04,.77,wake);
        }
        float lift=(1.-smoothstep(.5,1.35,abs(q.x)))*(1.-smoothstep(.5,1.32,abs(q.y+.76)));
        float brow=f.g*(.20*expression.z+.06*acting.x*(.3-clamp(q.x,-1.,1.)));
        if(irisTravel.x>0.){
          vec2 uvEye=local*vec2(1.,.5);
          vec4 white=textureLod(irisMap,uvEye,lod);
          if(white.a>0. && closure<1.){
            float perspective=eye.z/max(eyes[0].z,eyes[1].z);
            vec2 offset=(along*attention.x*irisTravel.x+n*attention.y*irisTravel.y)*(1.-closure)*perspective;
            vec2 pupil=uvEye+vec2(0.,.5);
            vec4 base=textureLod(irisMap,pupil,lod);
            vec4 moved=textureLod(irisMap,pupil-offset/(field.zw*vec2(1.,2.)),lod);
            color.rgb=clamp(color.rgb+white.a*(moved.a*(moved.rgb-white.rgb)-base.a*(base.rgb-white.rgb)),0.,1.);
          }
        }else{
          vec2 shift=-(along*attention.x*eye.z*.15+n*attention.y*eye.w*.13)*f.r;
          shift+=n*eye.w*(brow+.21*expression.y*lift);
          color.rgb=textureLod(actorMap,(eyePx+shift*(1.-closure))/size,lod).rgb;
        }
        if(closure>.001){
          vec4 lid=textureLod(closedMap,uv,lod);
          vec2 ends=eye.y+(f.ba-.5)*6.*eye.w;
          float slide=max(0.,ends.y-ends.x)*(1.-closure);
          float d=(eyePx.y-ends.y)/eye.w;
          float upper=1.-smoothstep(.08,.20,d+slide/eye.w);
          float lower=smoothstep(-.08,.08,d-1.24*(1.-closure));
          vec4 cover=textureLod(closedMap,(eyePx+vec2(0.,slide))/size,lod);
          vec4 below=textureLod(closedMap,vec2(eyePx.x,max(eyePx.y,ends.y+.24*eye.w))/size,lod);
          float seal=smoothstep(.78,.996,closure);
          vec3 ink=mix(mix(below.a>.02?below.rgb:lid.rgb,cover.a>.02?cover.rgb:lid.rgb,upper),lid.rgb,seal);
          color.rgb=mix(color.rgb,ink,lid.a*mix(max(upper,lower),1.,seal)*smoothstep(0.,.22,closure));
        }
      }
      color.rgb=mouthColor(color.rgb,lod);
      ${ring ? 'color.rgb=reflectLight(color.rgb,lighting.xyz);' : ''}
      result=vec4(color.rgb*color.a,color.a);
    }`);
  const {u}=actor;
  const eyes=new Float32Array(8),angles=new Float32Array(2);
  fit.eyes.forEach((e,i)=>{eyes.set(e.slice(0,4),4*i);angles[i]=e[4]});
  const [mx,my,mw,mh,roll]=fit.mouth;
  gl.uniform2f(u.size,W,H);
  gl.uniform4fv(u.field,fit.field);
  gl.uniform4fv(u.eyes,eyes);
  gl.uniform2fv(u.angles,angles);
  gl.uniform1i(u.eyeCount,fit.eyes.length);
  gl.uniform2fv(u.irisTravel,fit.irisTravel??[0,0]);
  const face=fit.expression;
  gl.uniform4f(u.facial,face?.closedAtRest?1:0,face?.smile??1,face?.profile??0,face?.lipFalloff??1);
  gl.uniform1i(u.smileEyes,face?.smileEyes?1:0);
  gl.uniform1i(u.localSmile,face?.localSmile?1:0);
  gl.uniform4f(u.mouth,mx,my,mw,mh);
  gl.uniform2f(u.lipDir,Math.cos(roll),Math.sin(roll));
  return function draw(p,travelX,travelY) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if(coals){
      gl.bindVertexArray(coalGeometry);
      gl.useProgram(coals.p);
      gl.uniform3fv(coals.u.halo,p.halo);
      gl.uniform2f(coals.u.size,W,H);
      gl.uniform2f(coals.u.travel,travelX,travelY);
      gl.uniform1f(coals.u.zoom,p.zoom);
      sampler(coals.u.plateMap,0,tex.plate);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,fit.emberRegions.length);
      gl.bindVertexArray(null);
      gl.useProgram(wings.p);
      gl.uniform3fv(wings.u.halo,p.halo);
      gl.uniform2f(wings.u.size,W,H);
      gl.uniform2f(wings.u.travel,travelX,travelY);
      gl.uniform2f(wings.u.drive,Math.max(-1,Math.min(1,p.breath)),p.acting[2]);
      gl.uniform1f(wings.u.zoom,p.zoom);
      sampler(wings.u.plateMap,0,tex.plate);
      sampler(wings.u.sourceMap,2,tex.source);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,96);
    }
    gl.useProgram(actor.p);
    gl.uniform2f(u.travel,travelX,travelY);
    gl.uniform1f(u.zoom,p.zoom);
    gl.uniform4f(u.movement,p.tilt,p.wind,p.breath,p.coat);
    gl.uniform4f(u.attention,p.gazeX,p.gazeY,p.blink,p.reaction);
    gl.uniform4fv(u.joints,p.arm);
    gl.uniform4fv(u.acting,p.acting);
    gl.uniform3fv(u.expression,p.expression);
    gl.uniform3fv(u.lips,p.lips);
    if(ring){
      gl.uniform3fv(u.halo,p.halo);
      sampler(u.haloMap,7,ring);
      sampler(u.emberMap,6,tex.EmberLight);
    }
    sampler(u.actorMap,0,tex.actor);
    sampler(u.closedMap,1,tex.closed);
    sampler(u.sourceMap,2,tex.source);
    sampler(u.cutMap,3,cut);
    sampler(u.muscleMap,4,control);
    sampler(u.irisMap,5,iris);
    gl.bindVertexArray(geometry);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
    if(sparks){
      gl.useProgram(sparks.p);
      sampler(sparks.u.sourceMap,2,tex.source);
      sampler(sparks.u.emberMap,6,tex.EmberLight);
      gl.uniform3fv(sparks.u.halo,p.halo);
      gl.uniform2f(sparks.u.size,W,H);
      gl.uniform2f(sparks.u.travel,travelX,travelY);
      gl.uniform1f(sparks.u.zoom,p.zoom);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,184);
    }
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  }
}

export { bindPortrait, emberDynamics };
