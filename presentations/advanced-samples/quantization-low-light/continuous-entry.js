// A first advance moves the same scene from the cover (0) into the lecture (1).
// The owner supplies the drawing and may apply the same clock to headings and camera.
function continuousEntry(render) {
  let clock=0, handle=0, value=0;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>x*x*(3-2*x);
  function stop(){cancelAnimationFrame(handle);handle=0}
  function show(u){
    value=clamp(u);
    render(value,1-ease(clamp(value/.32)));
  }
  function seek(u){
    stop();
    // Invert smoothstep for exact resumption, including a frozen feedback frame.
    clock=.5-Math.sin(Math.asin(1-2*clamp(u))/3);
    show(u);
  }
  function to(target,ms=1450,done=()=>{}){
    stop();
    const start=clock,begin=performance.now(),end=target?1:0;
    function tick(now){
      const step=Math.max(0,now-begin)/ms;
      clock=end>start?Math.min(end,start+step):Math.max(end,start-step);
      show(ease(clock));
      if(clock!==end)handle=requestAnimationFrame(tick);
      else{handle=0;done()}
    }
    if(!ms||start===end||matchMedia('(prefers-reduced-motion: reduce)').matches){
      seek(end);done();return;
    }
    show(value);handle=requestAnimationFrame(tick);
  }
  return {to,seek,stop,get value(){return value},get running(){return !!handle}};
}
