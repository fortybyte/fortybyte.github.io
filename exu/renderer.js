import { bindPortrait, emberDynamics } from './portrait.js';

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
  uniform sampler2D actorLayer, plateMap;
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
    vec3 background = plateAt(((uv-.5)/zoom + .5)*size + .56*travel);
    result = vec4(srgb(actor.rgb + (1.-actor.a)*background), 1.);
  }`;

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

  function attrib(index, count, type, stride, offset, divisor = 0) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, count, type, false, stride, offset);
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

  function upload(t, image, mask = false) {
    if ((image.naturalWidth || image.width) !== w || (image.naturalHeight || image.height) !== h) throw Error('Mismatched wallpaper layer.');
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
  for (const key of ['source', 'plate', 'actor', 'closed', 'EmberLight']) {
    tex[key] = texture();
    upload(tex[key], assets[key]);
  }
  const portrait = bindPortrait(fit, { gl, tex, assets, object, buffer, attrib, program, texture, upload, sampler });
  const { p: combine, u } = program('Composition', surface, composite);
  gl.uniform2f(u.size, w, h);
  const fbo = object('Framebuffer');
  const layer = texture();
  let width = 0, height = 0;

  return function draw(p) {
    if (gl.isContextLost()) throw Error('Lost wallpaper context.');
    const dx = p.x * fit.travel[0], dy = p.y * fit.travel[1];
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
      gl.viewport(0, 0, width, height);
    }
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
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (resized && gl.getError() !== gl.NO_ERROR) throw Error('Could not render the wallpaper.');
  };
}
