// Exusiai's resting pose and the joint springs from the desktop portrait driver.
export function createMotion(fit) {
  function spring(stiffness, damping) {
    let value = 0, velocity = 0;
    return (target, dt) => {
      velocity += ((target - value) * stiffness - velocity * damping) * dt;
      return value += velocity * dt;
    };
  }
  const eye = spring(1450,70), head = spring(108,18), shoulder = spring(95,17), hair = spring(73,10);
  const elbow = spring(193,23), wrist = spring(263,25), near = spring(89,8), far = spring(60,6.9);
  const brow = spring(610,43), cheek = spring(155,22), chin = spring(124,17);
  const easeX = spring(154,23), easeY = spring(154,23);
  const smooth = t => { const x = Math.max(0, Math.min(1,t)); return x*x*(3-2*x) };
  const pulse = (t,rise,hold,fall) => smooth(t/rise)*(1-smooth((t-rise-hold)/fall));
  const scale = 74/85;
  const pose = {
    zoom: fit.zoom, x: 0, y: 0, tilt: 0, wind: 0, coat: 0, breath: 0,
    blink: 1, gazeX: 0, gazeY: 0, reaction: 0, lips: [0,0,0],
    expression: [0,0,0], acting: [0,0,0,0], arm: [0,0,0,0]
  };

  let targetX = 0, targetY = 0, age = Infinity, until = 0, lift = 0, initial = 0;
  function step(h) {
    age += h;
    const down = age - until, up = down < 0;
    const x = easeX(up ? targetX : 0,h), y = easeY(up ? targetY : 0,h);
    const look = eye(up ? .30+.45*pulse(age,.045,.16,.31) : -.24*pulse(down,.1,.26,.23),h);
    const turn = head(look+.25*x,h);
    const target = until === Infinity ? .99 : .79;
    lift = elbow(up ? initial+(target-initial)*smooth((age-.035)/.08) : 0,h);
    const hand = wrist(lift,h);
    const a = .65*lift+.35*hand, b = .53*lift+.47*hand;
    pose.arm = [-.074*lift*scale,-.113*hand*scale,(near(a,h)-a)*.153*scale,(far(b,h)-b)*.122*scale];
    const coat = shoulder(.82*lift+.12*turn,h);
    const fringe = hair(turn+.36*coat,h);
    const alert = brow(up ? .28+.72*pulse(age,.055,.18,.30) : .58*pulse(down,.06,.04,.16),h);
    const smile = cheek(pulse(down-.09,.23,.37,.69),h);
    const jaw = chin(-.45*alert+.22*lift+.65*pulse(down-.13,.16,.03,.33)+.18*y,h);
    pose.expression = [smile*scale,(.69*alert-.35*smile)*scale,(.65*alert+.18*smile)*scale];
    pose.acting = [(.68*alert+.61*smile)*scale, jaw*scale, coat*scale, (fringe-turn-.36*coat)*scale];
    pose.tilt = (.28*turn-.23*smile)*scale;
    pose.breath = (.24*alert-.15*smile)*scale;
    pose.blink = smooth(down/.4);
    pose.gazeX = x*(1-.55*Math.abs(look))+look;
    pose.gazeY = y-.38*look+.2*smile;
  }

  function cameraAxis() {
    let value = 0, velocity = 0;
    return (target, dt) => {
      const offset = value - target, decay = Math.exp(-14 * dt);
      const slope = velocity + 14 * offset;
      value = target + (offset + slope * dt) * decay;
      velocity = (velocity - 14 * slope * dt) * decay;
      if (Math.abs(target - value) < .0005 && Math.abs(velocity) < .006) {
        value = target;
        velocity = 0;
      }
      return value;
    };
  }
  const pan = cameraAxis(), tilt = cameraAxis();

  return {
    press() { age = 0; until = 1.35; initial = lift },
    drag(x,y) { until = Infinity; targetX = x; targetY = y },
    release() { if (until === Infinity) until = Math.max(age,.20); targetX = targetY = 0 },
    frame(t, delta, x = 0, y = 0) {
      pose.x = pan(x,delta);
      pose.y = tilt(y,delta);
      const steps = Math.ceil(delta*120);
      if (age < until+3) for (let i=0; i<steps; i++) step(delta/steps);
      const angle = 2*Math.PI*t/11;
      pose.halo = [Math.cos(angle), Math.sin(angle), t];
      return pose;
    }
  };
}
