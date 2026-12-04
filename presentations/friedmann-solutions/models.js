// a(today) = 1. tau = H0 (t - today). H0 is fixed in all comparisons.
const hubbleGyr = 3.0856775814913673e19 / 70 / (365.25 * 86400 * 1e9);
const fractions = {r: 0.00009, m: 0.30, v: 0.69991};
function integrate(f, upper, panels = 2048) {
  let sum = f(0) + f(upper);
  for (let j = 1; j < panels; j++) sum += (j % 2 ? 4 : 2) * f(upper * j / panels);
  return sum * upper / (3 * panels);
}
function mixedAge(a) {
  const {r,m,v} = fractions;
  return integrate(x => x / Math.sqrt(r + m*x + v*x**4), a);
}
function distanceGpc(z, mixed) {
  const {r,m,v} = fractions;
  return (1+z)*299792.458/70/1000 * integrate(x => 1/Math.sqrt(mixed ? r*(1+x)**4+m*(1+x)**3+v : (1+x)**3), z);
}
const model = {
  radiation:{name:'Radiation', color:'#e9b679', tau:a=>(a*a-1)/2, age:0.5},
  matter:{name:'Matter', color:'#79c8bc', tau:a=>(a**1.5-1)*2/3, age:2/3},
  vacuum:{name:'Vacuum', color:'#c3b1ed', tau:a=>Math.log(a), age:Infinity},
  empty:{name:'Empty open', color:'#b1c9de', tau:a=>a-1, age:1},
  mixed:{name:'Mixture', color:'#f4dfb1', tau:a=>mixedAge(a)-mixedNow, age:0}
};
const mixedNow=mixedAge(1);
model.mixed.age=mixedNow;
function curved(kind,eta) {
  if(kind==='closed') return {a:1-Math.cos(eta), tau:eta-Math.sin(eta)-(Math.PI/2-1)};
  const s=Math.sqrt(2)/2, now=Math.acosh(3);
  return {a:(Math.cosh(eta)-1)/2,tau:s*(Math.sinh(eta)-eta-Math.sinh(now)+now)};
}
