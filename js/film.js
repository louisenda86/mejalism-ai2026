// Exposes the scene on worn 35 mm stock: halation, grain, dust, scratches, a little gate weave.
import * as THREE from '../vendor/three.module.js'
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const pass = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: 'varying vec2 vUv;\n' + frag, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending })
const u = v => ({ value: v }), LEVELS = 6
export function noiseTexture(n = 256) {
  const d = new Uint8Array(n * n * 4); let s = 1; for (let i = 0; i < d.length; i++) { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9E3779B9 | 0; s ^= s >>> 12; d[i] = (s >>> 8) & 255 }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t
}
export class Film {
  constructor(renderer) {
    this.r = renderer; renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.stage = new THREE.Scene().add(this.quad)
    this.down = pass(`uniform sampler2D map; uniform vec2 px; uniform float first;
      vec3 s(vec2 o){ vec3 c = min(texture2D(map, vUv + o * px).rgb, vec3(14.)); if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.22, .95, l); } return c; }
      void main(){ vec3 c = s(vec2(0.)) * .25; for (int i = 0; i < 4; i++) { vec2 d = vec2(i < 2 ? -1. : 1., (i == 0 || i == 2) ? -1. : 1.); c += s(d) * .125 + s(d * vec2(2., 0.) * (i < 2 ? 1. : 1.)) * .0625; } gl_FragColor = vec4(c, 1.); }`, { map: u(null), px: u(new THREE.Vector2()), first: u(0) })
    this.up = pass(`uniform sampler2D map, wide; uniform vec2 px; uniform float mixIn;
      void main(){ vec3 c = vec3(0.); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { float w = (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.) / 16.; c += texture2D(wide, vUv + vec2(x, y) * px).rgb * w; } gl_FragColor = vec4(texture2D(map, vUv).rgb + c * mixIn, 1.); }`, { map: u(null), wide: u(null), px: u(new THREE.Vector2()), mixIn: u(.92) })
    this.grade = pass(`uniform sampler2D map, glow, noise; uniform vec2 size; uniform float big, frame, fade, glowAmount, lines, grain, jolt;
      float h(float n){ return fract(sin(n * 91.345) * 47453.5453); }
      vec3 film(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main(){
        vec2 weave = (vec2(h(frame), h(frame + 7.)) - .5) * .0011, uv = vUv + weave, q = uv - .5; uv = .5 + q * (1. + dot(q, q) * .012);
        float tear = step(.985, h(floor(uv.y * 46.) + frame * 3.1)) * jolt; uv.x += tear * .012 * (h(frame) - .5);
        vec2 ca = q * (.0014 + jolt * .004); vec3 c = vec3(texture2D(map, uv + ca).r, texture2D(map, uv).g, texture2D(map, uv - ca).b);
        vec3 g = texture2D(glow, uv).rgb; c += g * glowAmount * vec3(1.05, .92, 1.10); c += vec3(.55, .10, .04) * dot(g, vec3(.5, .3, .1)) * .05;
        c *= 1. - .52 * smoothstep(.30, .92, length(q * vec2(1., .82)) * 1.25);
        c = film(c * 1.02 + vec3(.0045, .0040, .0052)); c = pow(c, vec3(1. / 2.2));
        // Scan lines sit in the picture only where it glows.
        float lum = dot(c, vec3(.3, .55, .15)); c *= 1. - lines * .16 * (.5 + .5 * sin(vUv.y * size.y / big * 2.0944)) * smoothstep(.05, .5, lum);
        vec2 p = vUv * size / (256. * pow(big, .7)); vec2 o = vec2(h(frame + 1.), h(frame + 2.));
        vec3 n = texture2D(noise, p * .74 + o).rgb * .6 + texture2D(noise, p * .37 + o.yx).gbr * .4 - .5; float m = n.r + n.g * .4;
        c += (vec3(m) * .72 + n * .34) * grain * (.10 + .30 * sqrt(clamp(lum, 0., 1.)) * (1.25 - lum));
        // Dust and hairs: a few new ones each printed frame.
        for (int i = 0; i < 7; i++) { float k = float(i) * 13.7 + floor(frame / (i < 4 ? 1. : 9.)) * 5.3; vec2 at = vec2(h(k), h(k + 1.)), d = (vUv - at) * vec2(size.x / size.y, 1.); float a = h(k + 2.) * 6.28; d = mat2(cos(a), -sin(a), sin(a), cos(a)) * d; float len = i < 4 ? .0012 : .010 * h(k + 3.) + .002; d.y += sin(d.x * 260. + a) * .0016; float s = smoothstep(.0011, .0002, abs(d.y)) * smoothstep(len, len * .6, abs(d.x)); c += s * vec3(.42, .43, .40) * h(k + 4.) * grain; }
        float col = h(floor(frame / 40.) + .5); c += smoothstep(.0006, 0., abs(vUv.x - col - sin(vUv.y * 3.) * .001)) * .05 * step(.6, h(floor(frame / 40.))) * h(frame);
        gl_FragColor = vec4(c * fade, 1.); }`, { map: u(null), glow: u(null), noise: u(noiseTexture()), size: u(new THREE.Vector2()), big: u(1), frame: u(0), fade: u(1), glowAmount: u(.62), lines: u(0), grain: u(1), jolt: u(0) })
  }
  resize(w, h, samples) {
    this.main?.dispose(); this.half?.dispose(); this.mips?.forEach(m => m.forEach(t => t.dispose()))
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }
    this.main = new THREE.WebGLRenderTarget(w, h, { ...opt, depthBuffer: true, samples })
    // Above 1080p the glow is still worked out from a 1080p copy, so it spreads just as far across the picture.
    const big = Math.max(1, h / 1080); this.half = big > 1 ? new THREE.WebGLRenderTarget(Math.round(w / big), Math.round(h / big), opt) : null; this.grade.uniforms.big.value = big; w = Math.round(w / big); h = Math.round(h / big); this.mips = Array.from({ length: LEVELS }, (_, i) => [0, 1].map(() => new THREE.WebGLRenderTarget(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1), opt))); this.grade.uniforms.size.value.set(this.main.width, this.main.height)
  }
  // ---- printing, for video. The picture goes to its own sheet, marks are laid over it, and it is read back as video colour.
  openPrint(w, h, mark) {
    this.closePrint(); const flat = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, t = new THREE.CanvasTexture(mark); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter
    this.sheet = new THREE.WebGLRenderTarget(w, h, flat); this.planes = new THREE.WebGLRenderTarget(w / 4, h * 1.5, { ...flat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.bytes = new Uint8Array(w * h * 1.5)
    this.copy ||= pass('uniform sampler2D map; void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.); }', { map: u(null) })
    this.stampMat ||= new THREE.ShaderMaterial({ vertexShader: 'uniform vec4 at; uniform float turn, aspect; varying vec2 vUv; void main(){ vUv = uv; vec2 p = position.xy * at.z; p = vec2(p.x * cos(turn) + p.y * sin(turn), p.y * cos(turn) - p.x * sin(turn)); gl_Position = vec4(at.xy + p * vec2(1., aspect), 0., 1.); }', fragmentShader: 'uniform sampler2D map; uniform vec4 at; varying vec2 vUv; void main(){ gl_FragColor = vec4(1., .231, .212, texture2D(map, vUv).a * at.w); }', uniforms: { map: u(null), at: u(new THREE.Vector4()), turn: u(0), aspect: u(16 / 9) }, transparent: true, depthTest: false, depthWrite: false })
    this.stampMat.uniforms.map.value?.dispose(); this.stampMat.uniforms.map.value = t
    // Four bytes to a pixel: all of the brightness, then the two colour planes at half size. BT.709, 16 to 235, first row at the top.
    this.video ||= pass(`uniform sampler2D map; uniform vec2 size; const vec3 Y = vec3(.2126, .7152, .0722);
      float one(vec2 at){ float w = size.x, h = size.y; if (at.y < h) return (16. + 219. * dot(texture2D(map, vec2((at.x + .5) / w, 1. - (at.y + .5) / h)).rgb, Y)) / 255.;
        float r = at.y - h, v = step(h * .25, r); r = (r - v * h * .25) * 2. + step(w * .5, at.x); float x = mod(at.x, w * .5) * 2., y = 1. - (r * 2. + 1.) / h; vec3 c = (texture2D(map, vec2(x / w, y)).rgb + texture2D(map, vec2((x + 1.) / w, y)).rgb) * .5; float l = dot(c, Y); return (128. + 224. * (v > .5 ? (c.r - l) / 1.5748 : (c.b - l) / 1.8556)) / 255.; }
      void main(){ vec2 p = floor(gl_FragCoord.xy); p.x *= 4.; gl_FragColor = vec4(one(p), one(p + vec2(1., 0.)), one(p + vec2(2., 0.)), one(p + vec2(3., 0.))); }`, { map: u(null), size: u(new THREE.Vector2()) })
    this.video.uniforms.map.value = this.copy.uniforms.map.value = this.sheet.texture; this.video.uniforms.size.value.set(w, h)
  }
  // marks: [x, y, half width, strength, turn] in picture space. Returns the frame as I420 bytes and shows it on the page.
  print(scene, camera, look, marks) {
    this.render(scene, camera, look, this.sheet); const M = this.stampMat.uniforms; for (const [x, y, s, a, turn] of marks) { M.at.value.set(x, y, s, a); M.turn.value = turn; this.draw(this.stampMat, this.sheet) }
    this.draw(this.video, this.planes); this.r.readRenderTargetPixels(this.planes, 0, 0, this.planes.width, this.planes.height, this.bytes); this.draw(this.copy, null); return this.bytes
  }
  closePrint() { this.sheet?.dispose(); this.planes?.dispose(); this.sheet = this.planes = this.bytes = null }
  draw(mat, to) { this.quad.material = mat; this.r.setRenderTarget(to); this.r.render(this.stage, this.cam) }
  render(scene, camera, { frame, fade, glow = .62, lines = 0, grain = 1, jolt = 0 }, to = null) {
    const r = this.r, D = this.down.uniforms, U = this.up.uniforms, G = this.grade.uniforms
    r.setRenderTarget(this.main); r.setClearColor(0x000000, 1); r.clear(); r.render(scene, camera)
    let src = this.main; if (this.half) { D.map.value = src.texture; D.px.value.set(0, 0); D.first.value = 0; this.draw(this.down, this.half); src = this.half } this.mips.forEach(([a], i) => { D.map.value = src.texture; D.px.value.set(1 / src.width, 1 / src.height); D.first.value = i ? 0 : 1; this.draw(this.down, a); src = a })
    let wide = this.mips[LEVELS - 1][0]; for (let i = LEVELS - 2; i >= 0; i--) { U.map.value = this.mips[i][0].texture; U.wide.value = wide.texture; U.px.value.set(1 / wide.width, 1 / wide.height); this.draw(this.up, this.mips[i][1]); wide = this.mips[i][1] }
    G.map.value = this.main.texture; G.glow.value = wide.texture; G.frame.value = frame; G.fade.value = fade; G.glowAmount.value = glow; G.lines.value = lines; G.grain.value = grain; G.jolt.value = jolt; this.draw(this.grade, to)
  }
}
