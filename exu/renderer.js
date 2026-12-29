import { bindPortrait, emberDynamics } from './portrait.js?v=4';

const surface = `
  out vec2 uv;
  void main() {
    vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
    uv = vec2(p.x, 1. - p.y);
    gl_Position = vec4(2. * p - 1., 0., 1.);
  }`;

const composite = `
  ${emberDynamics}
  in vec2 uv;
  uniform sampler2D actorLayer, plateMap, cloudDepth;
  uniform vec2 size, travel;
  uniform float capeTime, zoom;
  out vec4 result;

  vec3 plateAt(vec2 pixel) {
    vec4 flow = airFlow(capeTime);
    vec2 moving = smokyAir(pixel, flow, capeTime);
    float stay = smoothstep(1460.,1670.,pixel.y) * (1.-smoothstep(2200.,2350.,pixel.y))
               * smoothstep(2400.,2630.,pixel.x) * (1.-smoothstep(3280.,3500.,pixel.x));
    vec2 p = capePlate(mix(moving,pixel,stay), capeTime) / size;
    vec3 plate = texture(plateMap, p).rgb;
    vec3 haze = texture(plateMap, (pixel - (moving-pixel)*.55)/size, 1.35).rgb;
    return smokeColor(pixel, plate, haze, flow);
  }

  vec3 srgb(vec3 x) {
    return mix(x*12.92, 1.055*pow(max(x,vec3(0.)),vec3(1./2.4))-.055, greaterThan(x,vec3(.0031308)));
  }

  void main() {
    vec4 actor = texelFetch(actorLayer, ivec2(gl_FragCoord.xy), 0);
    vec4 sampleDepth = texture(cloudDepth, vec2(uv.x, 1.-uv.y));
    float disparity = mix(.37, .25+.25*sampleDepth.r/max(.0001,sampleDepth.a), smoothstep(.05,.85,sampleDepth.a));
    vec3 background = plateAt(((uv-.5)/zoom + .5)*size + disparity*travel);
    result = vec4(srgb(actor.rgb + (1.-actor.a)*background), 1.);
  }`;

// Each far-to-near record stores the projected center, z0/z and opacity as
// UNORM16, then six half floats for the covariance in pinhole coordinates.
function createCloud({ gl, object, texture, program, buffer, attrib, floating }, fit, splats) {
  const stride = 20;
  const pass = program('Gaussian camera', `
    layout(location=0) in vec4 point;
    layout(location=1) in vec3 lxy;
    layout(location=2) in vec3 lz;
    layout(location=3) in vec2 corner;
    uniform vec2 size, travel;
    uniform float zoom, variance;
    flat out vec2 depthOpacity;
    out vec2 sigma;
    void main() {
      const float focal = 3383.38133;
      vec2 center = (point.xy - .5) * (size + 256.) - travel * point.z;
      vec2 shift = travel * point.z / focal;
      vec3 u = (vec3(lxy.x,0.,0.) + shift.x*lz) * (.001*focal);
      vec3 v = (vec3(lxy.yz,0.) + shift.y*lz) * (.001*focal);
      vec2 extent = vec2(dot(u,u), dot(v,v)) + variance;
      float xx = sqrt(extent.x);
      float yx = dot(u,v) / xx;
      float yy = sqrt(max(extent.y - yx*yx, 1e-8));
      sigma = corner * sqrt(max(0., 2.*log(255.*point.w)));
      vec2 pixel = center + vec2(sigma.x*xx, sigma.x*yx+sigma.y*yy);
      gl_Position = vec4(pixel * vec2(2.,-2.) * zoom / size, 0., 1.);
      depthOpacity = vec2(clamp(4.*(point.z-.25), 0., 1.), point.w);
    }`, `
    flat in vec2 depthOpacity;
    in vec2 sigma;
    out vec4 result;
    void main() {
      float alpha = min(.999, depthOpacity.y * exp(-.5*dot(sigma,sigma)));
      if (alpha < 1./255.) discard;
      result = vec4(depthOpacity.x*alpha, 0., 0., alpha);
    }`);

  const geometry = object('VertexArray');
  gl.bindVertexArray(geometry);
  const cloud = object('Buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, cloud);
  attrib(0, 4, gl.UNSIGNED_SHORT, stride, 0, 1, true);
  attrib(1, 3, gl.HALF_FLOAT, stride, 8, 1);
  attrib(2, 3, gl.HALF_FLOAT, stride, 14, 1);
  buffer(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]));
  attrib(3, 2, gl.FLOAT, 0, 0);
  gl.bindVertexArray(null);

  const width = 512, height = Math.round(width * fit.size[1]/fit.size[0]);
  const fbo = object('Framebuffer'), depth = texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, floating ? gl.RGBA16F : gl.RGBA8,
                width, height, 0, gl.RGBA, floating ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, depth, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('Could not allocate the Gaussian depth surface.');
  gl.uniform2fv(pass.u.size, fit.size);
  gl.uniform1f(pass.u.zoom, fit.zoom);
  let count, lastX, lastY;
  function replace(records, cell) {
    count = records.byteLength/stride;
    if (!count || !Number.isInteger(count)) throw Error('Incomplete splat data.');
    gl.bindBuffer(gl.ARRAY_BUFFER, cloud);
    gl.bufferData(gl.ARRAY_BUFFER, records, gl.STATIC_DRAW);
    gl.useProgram(pass.p);
    gl.uniform1f(pass.u.variance, (.75*cell)**2);
    lastX = lastY = undefined;
  }
  replace(splats, 64);
  function project(x, y) {
    if (x === lastX && y === lastY) return depth;
    lastX = x;
    lastY = y;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pass.p);
    gl.uniform2f(pass.u.travel, x, y);
    gl.bindVertexArray(geometry);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    return depth;
  }
  return { project, replace };
}

export function createRenderer(gl, fit, assets) {
  const [w, h] = fit.size;
  const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if (Math.max(w, h) > maxSize) throw Error('Artwork exceeds the GPU texture limit.');
  const floating = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');

  function object(kind) {
    const value = gl['create' + kind]();
    if (!value) throw Error('Could not allocate ' + kind);
    return value;
  }

  function program(name, vertex, fragment) {
    const p = object('Program');
    for (const [stage, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(stage);
      if (!shader) throw Error(name + ' shader allocation failed.');
      gl.shaderSource(shader, '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n' + code);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const logs = gl.getAttachedShaders(p).map(shader => gl.getShaderInfoLog(shader));
      throw Error(name + ': ' + [gl.getProgramInfoLog(p), ...logs].join('\n'));
    }
    gl.useProgram(p);
    const u = Object.create(null);
    const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; ++i) {
      const key = gl.getActiveUniform(p, i).name;
      u[key.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, key);
    }
    return { p, u };
  }

  function buffer(target, data) {
    gl.bindBuffer(target, object('Buffer'));
    gl.bufferData(target, data, gl.STATIC_DRAW);
  }

  function attrib(index, count, type, stride, offset, divisor = 0, normalized = false) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, count, type, normalized, stride, offset);
    gl.vertexAttribDivisor(index, divisor);
  }

  const target = gl.TEXTURE_2D;
  function texture() {
    const t = object('Texture');
    gl.bindTexture(target, t);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  }

  function upload(key, image, scale = 1) {
    if ((image.naturalWidth || image.width) !== w/scale || (image.naturalHeight || image.height) !== h/scale)
      throw Error('Mismatched wallpaper layer.');
    const t = tex[key], mask = key === 'cuts';
    gl.bindTexture(target, t);
    gl.texImage2D(target, 0, mask ? gl.RGBA8 : gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(target);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }

  function sampler(uniform, unit, t) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, t);
    gl.uniform1i(uniform, unit);
  }

  gl.disable(gl.DITHER);
  const tex = {};
  for (const key of ['source', 'plate', 'actor', 'closed', 'EmberLight', 'cuts']) {
    tex[key] = texture();
    upload(key, assets[key], 4);
  }
  const portrait = bindPortrait(fit, { gl, tex, object, buffer, attrib, program, texture, sampler });
  const { project, replace } = createCloud({ gl, object, texture, program, buffer, attrib, floating }, fit, assets.splats);
  const { p: combine, u } = program('Composition', surface, composite);
  gl.uniform2f(u.size, w, h);
  const fbo = object('Framebuffer');
  const layer = texture();
  let width = 0, height = 0;

  function draw(p) {
    if (gl.isContextLost()) throw Error('Lost wallpaper context.');
    const dx = p.x * fit.travel[0], dy = p.y * fit.travel[1];
    const depth = project(dx, dy);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    const resized = width !== gl.drawingBufferWidth || height !== gl.drawingBufferHeight;
    if (resized) {
      width = gl.drawingBufferWidth;
      height = gl.drawingBufferHeight;
      gl.bindTexture(target, layer);
      gl.texImage2D(target, 0, floating ? gl.RGBA16F : gl.RGBA8, width, height, 0, gl.RGBA,
                    floating ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, target, layer, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw Error('Could not allocate the portrait surface.');
    }
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    portrait(p, dx, dy);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(combine);
    gl.uniform2f(u.travel, dx, dy);
    gl.uniform1f(u.zoom, p.zoom);
    gl.uniform1f(u.capeTime, p.halo[2]);
    sampler(u.actorLayer, 0, layer);
    sampler(u.plateMap, 1, tex.EmberLight);
    sampler(u.cloudDepth, 2, depth);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (resized && gl.getError() !== gl.NO_ERROR) throw Error('Could not render the wallpaper.');
  }
  return { draw, upload, setCloud: data => replace(data, 8) };
}
