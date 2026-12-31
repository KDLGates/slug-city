'use strict';
// ================================================================
// Renderer: low-res target -> shade-banded lighting -> 256-colour palette.
// View pitch is done by shearing the projection (as Build did), so walls
// stay vertical when you look up and down.
// ================================================================
const R = { stip: { value: 0 } };
const MAX_LIGHTS = 16;

const LIGHT_GLSL = `
uniform vec4 lp[${MAX_LIGHTS}]; uniform vec3 lc[${MAX_LIGHTS}]; uniform int ln; uniform vec3 eye; uniform float vis;
vec3 shadeAt(vec3 base, vec3 wp, vec3 n, float useN){
  vec3 L = base * clamp(1.08 - distance(wp, eye) * vis, 0.14, 1.0);
  for (int i = 0; i < ${MAX_LIGHTS}; i++) {
    if (i >= ln) break;
    vec3 v = lp[i].xyz - wp; float q = 1.0 - dot(v, v) / (lp[i].w * lp[i].w);
    if (q > 0.0) { float nd = mix(1.0, clamp(dot(n, normalize(v)) * 0.75 + 0.25, 0.0, 1.0), useN); L += lc[i] * q * q * nd; }
  }
  return floor(min(L, vec3(1.7)) * 20.0 + 0.5) / 20.0;
}`;

const WORLD_VS = `
attribute vec2 auv; attribute vec4 atile; attribute vec2 ainfo; // sector, fx
uniform sampler2D secLight; uniform vec3 tint;
varying vec3 wp, nrm, lit; varying vec2 vuv; varying vec4 tile; varying float fx;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0); wp = w.xyz; nrm = normalize(mat3(modelMatrix) * normal);
  vuv = auv; tile = atile; fx = ainfo.y;
  lit = texture2D(secLight, vec2((ainfo.x + 0.5) / 256.0, 0.5)).rgb * 2.0 * tint;
  // tiny fake "wall facing" shade so corners read, like hand-shaded Build walls
  lit *= abs(nrm.y) > 0.5 ? 1.0 : (0.86 + 0.14 * abs(nrm.z));
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const WORLD_FS = `
uniform sampler2D atlas; uniform float time, fade; uniform vec4 clip;
varying vec3 wp, nrm, lit; varying vec2 vuv; varying vec4 tile; varying float fx;
${LIGHT_GLSL}
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
void main(){
  if (dot(vec4(wp, 1.0), clip) < 0.0) discard;
  vec4 T = floor(tile + 0.5); vec2 p = vuv;
  if (fx > 0.5 && fx < 1.5) p += vec2(sin(time * 0.9 + vuv.y * 0.12) * 5.0, time * 7.0 + cos(vuv.x * 0.1 + time) * 4.0);
  if (fx > 1.5 && fx < 2.5) p += floor(vec2(h2(vec2(floor(time * 15.0), 1.0)), h2(vec2(2.0, floor(time * 15.0)))) * 32.0);
  if (fx > 3.5) { float m = floor(time * 48.0); p += fx < 4.5 ? vec2(-m, 0.0) : fx < 5.5 ? vec2(m, 0.0) : fx < 6.5 ? vec2(0.0, -m) : vec2(0.0, m); } // conveyor belts
  vec4 t = texture2D(atlas, (floor(mod(p, T.zw)) + T.xy + 0.5) / ${ATLAS}.0);
  if (t.a < 0.25) discard;
  if (fx > 2.5 && fx < 3.5 && t.a < 0.75) { vec2 c = floor(vuv / 32.0); float b = floor(time * 2.13); float r = h2(c + b * 0.37); t.rgb = mix(hue(floor(r * 7.0) / 7.0), vec3(1.0), 0.12) * (h2(c * 1.7 + b) > 0.42 ? 0.95 : 0.22); }
  vec3 L = shadeAt(lit, wp, nrm, 1.0);
  if (t.a < 0.75) L = max(L, vec3(1.0));
  gl_FragColor = vec4(t.rgb * L, fade);
}`;
const SPR_VS = `
attribute vec2 off; attribute vec2 auv; attribute vec4 col; // rgb light, bright flag
varying vec3 wp; varying vec2 vuv; varying vec4 vcol;
void main(){
  vec3 right = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
  vec3 p = position + right * off.x + vec3(0.0, off.y, 0.0);
  wp = position; vuv = auv; vcol = col;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const SPR_FS = `
uniform sampler2D atlas; uniform vec4 clip; varying vec3 wp; varying vec2 vuv; varying vec4 vcol;
${LIGHT_GLSL}
void main(){
  if (dot(vec4(wp, 1.0), clip) < 0.0) discard;
  vec4 t = texture2D(atlas, vuv);
  if (t.a < 0.25) discard;
  vec3 L = min(shadeAt(vcol.rgb, wp, vec3(0.0), 0.0), vec3(1.2));
  if (t.a < 0.75) L = max(L, vec3(1.0));
  gl_FragColor = vec4(mix(t.rgb * L, vec3(1.0, 0.95, 0.85), vcol.a), 1.0);
}`;
const BAKE_VS = `varying vec3 vN, vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vP = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`;
const BAKE_FS = `
uniform vec3 col, lit; uniform float bright, stripe, spots, stip; varying vec3 vN, vP;
float h3(vec3 p){ return fract(sin(dot(p, vec3(12.98, 78.23, 37.71))) * 43758.5453); }
void main(){
  if (stip > 0.5 && mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y) * 2.0, 3.0) > 0.5) discard; // cloaked
  vec3 n = normalize(vN);
  float l = 0.40 + 0.62 * max(dot(n, normalize(vec3(0.45, 0.8, 0.6))), 0.0) + 0.16 * max(dot(n, normalize(vec3(-0.9, 0.0, 0.2))), 0.0);
  l = floor(l * 9.0 + 0.5) / 9.0;
  vec3 c = col;
  if (stripe > 0.0 && fract(vP.x * stripe) < 0.22) c = c * 1.5 + 0.08;
  if (spots > 0.0) { vec3 q = floor(vP * spots); if (h3(q) > 0.72) c *= 0.66; }
  c *= 0.93 + 0.14 * h3(floor(vP * 60.0));
  gl_FragColor = vec4(bright > 0.5 ? c : c * l * lit, bright > 0.5 ? 0.5 : 1.0);
}`;

// Quad soup with the attributes the world shader wants
class GeoB {
  constructor(sec = 0) { this.p = []; this.n = []; this.uv = []; this.t = []; this.i = []; this.idx = []; this.sec = sec; }
  vert(p, n, u, v, t, fx) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.uv.push(u, v); this.t.push(t.x, t.y, t.w, t.h); this.i.push(this.sec, fx); return this.p.length / 3 - 1; }
  // corners: top-left, top-right, bottom-right, bottom-left as seen from the front
  quad(a, b, c, d, n, uv, name, fx = 0) {
    const t = Tex[name] || Tex.concrete, i = this.vert(a, n, uv[0], uv[1], t, fx);
    this.vert(b, n, uv[2], uv[3], t, fx); this.vert(c, n, uv[4], uv[5], t, fx); this.vert(d, n, uv[6], uv[7], t, fx);
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    return this;
  }
  // Axis box. tex: string or {all,top,side,front(+z),back,left,right,bottom}. fit stretches the texture to each face.
  box(x0, y0, z0, x1, y1, z1, tx, { fit = false, fx = 0, skip = '' } = {}) {
    const T = (f) => (typeof tx === 'string' ? tx : tx[f] || (f !== 'top' && f !== 'bottom' ? tx.side : null) || tx.all || tx.side);
    const E = 0.02;
    const side = (f, nx, nz, ax, az, bx, bz) => {
      const name = T(f); if (!name || skip.includes(f)) return;
      const t = Tex[name], w = fit ? t.w : Math.hypot(bx - ax, bz - az) * PPM, h = fit ? t.h : (y1 - y0) * PPM, v0 = fit ? 0 : t.h - h;
      this.quad([ax, y1, az], [bx, y1, bz], [bx, y0, bz], [ax, y0, az], [nx, 0, nz], [E, v0 + E, w - E, v0 + E, w - E, v0 + h - E, E, v0 + h - E], name, fx);
    };
    side('front', 0, 1, x0, z1, x1, z1); side('back', 0, -1, x1, z0, x0, z0);
    side('right', 1, 0, x1, z1, x1, z0); side('left', -1, 0, x0, z0, x0, z1);
    const flat = (f, y, ny) => {
      const name = T(f); if (!name || skip.includes(f)) return;
      const t = Tex[name], w = fit ? t.w : (x1 - x0) * PPM, h = fit ? t.h : (z1 - z0) * PPM;
      this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, ny, 0], [E, E, w - E, E, w - E, h - E, E, h - E], name, fx);
    };
    flat('top', y1, 1); flat('bottom', y0, -1);
    return this;
  }
  cyl(cx, cz, y0, y1, r, name, topName, seg = 8, r1 = r, { wrap = 1, fx = 0 } = {}) {
    const t = Tex[name];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * TAU, b = ((i + 1) / seg) * TAU, m = (a + b) / 2;
      const P = (q, y, rr) => [cx + Math.sin(q) * rr, y, cz + Math.cos(q) * rr];
      const u0 = (i / seg) * t.w * wrap + 0.02, u1 = ((i + 1) / seg) * t.w * wrap - 0.02;
      this.quad(P(a, y1, r1), P(b, y1, r1), P(b, y0, r), P(a, y0, r), [Math.sin(m), 0, Math.cos(m)], [u0, 0.02, u1, 0.02, u1, t.h - 0.02, u0, t.h - 0.02], name, fx);
      if (topName) { const T = Tex[topName], c = T.w / 2; this.quad([cx, y1, cz], P(a, y1, r1), P(b, y1, r1), [cx, y1, cz], [0, 1, 0], [c, c, c + Math.sin(a) * c * 0.9, c + Math.cos(a) * c * 0.9, c + Math.sin(b) * c * 0.9, c + Math.cos(b) * c * 0.9, c, c], topName, fx); }
    }
    return this;
  }
  // A rounded lump: an ellipsoid with the texture wrapped round it
  ball(cx, cy, cz, rx, ry, rz, name, { seg = 12, rings = 6, wrap = 3, fx = 0 } = {}) {
    const t = Tex[name], P = (a, e) => [cx + Math.sin(a) * Math.cos(e) * rx, cy + Math.sin(e) * ry, cz + Math.cos(a) * Math.cos(e) * rz];
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = (i / seg) * TAU, b = ((i + 1) / seg) * TAU, e0 = (j / rings - 0.5) * Math.PI, e1 = ((j + 1) / rings - 0.5) * Math.PI, m = (a + b) / 2, e = (e0 + e1) / 2;
      const n = [Math.sin(m) * Math.cos(e) / rx, Math.sin(e) / ry, Math.cos(m) * Math.cos(e) / rz], k = Math.hypot(...n), u0 = (i / seg) * t.w * wrap + 0.02, u1 = ((i + 1) / seg) * t.w * wrap - 0.02, v0 = (1 - (j + 1) / rings) * t.h + 0.02, v1 = (1 - j / rings) * t.h - 0.02;
      this.quad(P(a, e1), P(b, e1), P(b, e0), P(a, e0), n.map((v) => v / k), [u0, v0, u1, v0, u1, v1, u0, v1], name, fx);
    }
    return this;
  }
  // Half a ball bulging along (nx,ny,nz), with one picture seen face on: an eye, a porthole
  dome(cx, cy, cz, nx, ny, nz, r, name, { seg = 16, rings = 5, deep = r, fx = 0 } = {}) {
    const t = Tex[name], L = Math.hypot(nx, ny, nz), d = [nx / L, ny / L, nz / L], h = Math.hypot(d[0], d[2]), R = [d[2] / h, 0, -d[0] / h], U = [-d[0] * d[1] / h, h, -d[2] * d[1] / h];
    const at = (e, a) => { const s = Math.sin(e) * r, c = Math.cos(e) * deep; return [0, 1, 2].map((i) => [cx, cy, cz][i] + s * (Math.cos(a) * R[i] + Math.sin(a) * U[i]) + c * d[i]); };
    const uv = (e, a) => [(0.5 + 0.49 * Math.sin(e) * Math.cos(a)) * t.w, (0.5 - 0.49 * Math.sin(e) * Math.sin(a)) * t.h];
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const e0 = (j / rings) * Math.PI / 2, e1 = ((j + 1) / rings) * Math.PI / 2, a = (i / seg) * TAU, b = ((i + 1) / seg) * TAU, m = (a + b) / 2, e = (e0 + e1) / 2;
      this.quad(at(e1, b), at(e1, a), at(e0, a), at(e0, b), [0, 1, 2].map((k) => Math.sin(e) * (Math.cos(m) * R[k] + Math.sin(m) * U[k]) + Math.cos(e) * d[k]), [...uv(e1, b), ...uv(e1, a), ...uv(e0, a), ...uv(e0, b)], name, fx);
    }
    return this;
  }
  // Flat picture on a wall. (x,y,z) is the centre, (nx,nz) the facing.
  sign(x, y, z, nx, nz, w, h, name, fx = 0, e = 0.02) {
    const t = Tex[name], rx = nz * w / 2, rz = -nx * w / 2; x += nx * e; z += nz * e;
    return this.quad([x - rx, y + h / 2, z - rz], [x + rx, y + h / 2, z + rz], [x + rx, y - h / 2, z + rz], [x - rx, y - h / 2, z - rz], [nx, 0, nz], [0.02, 0.02, t.w - 0.02, 0.02, t.w - 0.02, t.h - 0.02, 0.02, t.h - 0.02], name, fx);
  }
  build() {
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('auv', F(this.uv, 2)); g.setAttribute('atile', F(this.t, 4)); g.setAttribute('ainfo', F(this.i, 2));
    g.setIndex(this.idx); g.computeBoundingSphere();
    return g;
  }
  mesh(mat = R.worldMat) { return new THREE.Mesh(this.build(), mat); }
}

// Batched camera-facing sprites
class SpriteBatch {
  constructor(max, texture, additive = false) {
    this.max = max; this.n = 0;
    const g = (this.g = new THREE.BufferGeometry());
    const A = (name, s) => { const a = new THREE.BufferAttribute(new Float32Array(max * 4 * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
    this.pos = A('position', 3); this.off = A('off', 2); this.uv = A('auv', 2); this.col = A('col', 4);
    const idx = new Uint32Array(max * 6);
    for (let i = 0; i < max; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.ShaderMaterial({ vertexShader: SPR_VS, fragmentShader: SPR_FS, side: THREE.DoubleSide, uniforms: { ...R.shared, atlas: { value: texture } } });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false;
  }
  begin() { this.n = 0; }
  // x,y,z is the bottom centre
  add(x, y, z, w, h, u0, v0, u1, v1, r, g, b, flash = 0) {
    if (this.n >= this.max) return;
    const i = this.n++ * 4, P = this.pos.array, O = this.off.array, U = this.uv.array, C = this.col.array;
    for (let k = 0; k < 4; k++) {
      const q = i + k, lx = k === 0 || k === 3, top = k < 2;
      P[q * 3] = x; P[q * 3 + 1] = y; P[q * 3 + 2] = z;
      O[q * 2] = lx ? -w / 2 : w / 2; O[q * 2 + 1] = top ? h : 0;
      U[q * 2] = lx ? u0 : u1; U[q * 2 + 1] = top ? v1 : v0;
      C[q * 4] = r; C[q * 4 + 1] = g; C[q * 4 + 2] = b; C[q * 4 + 3] = flash;
    }
  }
  tex(name, x, y, z, w, h, light, flash) {
    const t = Tex[name], e = 0.02;
    this.add(x, y, z, w, h, (t.x + e) / ATLAS, (t.y + t.h - e) / ATLAS, (t.x + t.w - e) / ATLAS, (t.y + e) / ATLAS, light[0], light[1], light[2], flash);
  }
  end() { for (const a of [this.pos, this.off, this.uv, this.col]) { a.needsUpdate = true; } this.g.setDrawRange(0, this.n * 6); this.mesh.visible = this.n > 0; }
}

function initRenderer(canvas) {
  const r = (R.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }));
  r.setPixelRatio(1); r.autoClear = false;
  const dt = (d, w, h, wrap) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; if (wrap) t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
  R.dt = dt;
  R.atlasTex = dt(atlasData, ATLAS, ATLAS);
  const sky = generateSky(); R.skyTex = dt(sky.d, sky.w, sky.h, true);
  R.lut = dt(generatePalette(), 1024, 32);
  R.secData = new Uint8Array(256 * 4); R.secTex = dt(R.secData, 256, 1);
  const lp = [], lc = [];
  for (let i = 0; i < MAX_LIGHTS; i++) { lp.push(new THREE.Vector4()); lc.push(new THREE.Vector3()); }
  R.shared = { lp: { value: lp }, lc: { value: lc }, ln: { value: 0 }, eye: { value: new THREE.Vector3() }, vis: { value: 0.017 }, clip: { value: new THREE.Vector4(0, 0, 0, 1) }, time: { value: 0 } };
  const U = () => ({ ...R.shared, atlas: { value: R.atlasTex }, secLight: { value: R.secTex }, tint: { value: new THREE.Vector3(1, 1, 1) }, fade: { value: 1 } });
  R.worldMat = new THREE.ShaderMaterial({ vertexShader: WORLD_VS, fragmentShader: WORLD_FS, uniforms: U(), side: THREE.DoubleSide });
  R.decalMat = new THREE.ShaderMaterial({ vertexShader: WORLD_VS, fragmentShader: WORLD_FS, uniforms: U(), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  R.stainMat = new THREE.ShaderMaterial({ vertexShader: WORLD_VS, fragmentShader: WORLD_FS, uniforms: { ...U(), fade: { value: 0.5 } }, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); // dirt you can see the wall through

  R.scene = new THREE.Scene(); R.scene.autoUpdate = true;
  R.cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.04, 220); R.cam.rotation.order = 'YXZ';
  R.vmScene = new THREE.Scene(); R.vmCam = new THREE.PerspectiveCamera(54, 16 / 9, 0.01, 10);

  // sky backdrop
  const skyMat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { sky: { value: R.skyTex }, dawn: (R.dawn = { value: 0 }), inv: { value: new THREE.Matrix4() } },
    vertexShader: 'uniform mat4 inv; varying vec4 a, b; void main(){ a = inv * vec4(position.xy, -1.0, 1.0); b = inv * vec4(position.xy, 1.0, 1.0); gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D sky; uniform float dawn; varying vec4 a, b; void main(){ vec3 d = normalize(b.xyz / b.w - a.xyz / a.w); float u = atan(d.x, -d.z) / 6.2831853 * 2.0; float v = clamp(0.94 - d.y / max(length(d.xz), 0.05) * 0.78, 0.004, 0.996); float h = clamp(d.y / max(length(d.xz), 0.05), 0.0, 1.0), e = 0.5 + 0.5 * d.x; vec3 c = texture2D(sky, vec2(u, v)).rgb; gl_FragColor = vec4(mix(c, c * 0.45 + mix(vec3(1.0, 0.56, 0.24), vec3(0.34, 0.3, 0.5), sqrt(h)) * (0.45 + 0.5 * e), dawn), 1.0); }',
  });
  const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMat);
  skyMesh.frustumCulled = false; skyMesh.renderOrder = -10;
  const m4 = new THREE.Matrix4();
  skyMesh.onBeforeRender = (_r, _s, cam) => { m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); skyMat.uniforms.inv.value.copy(m4).invert(); skyMat.uniformsNeedUpdate = true; };
  R.scene.add(skyMesh);

  // final palette pass
  R.postMat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { src: { value: null }, lut: { value: R.lut }, usePal: { value: 1 }, tint: { value: new THREE.Vector4(0, 0, 0, 0) }, vig: { value: 0 }, grey: { value: 0 } },
    vertexShader: 'varying vec2 uvv; void main(){ uvv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D src, lut; uniform float usePal, vig, grey; uniform vec4 tint; varying vec2 uvv;
      void main(){ vec3 c = texture2D(src, uvv).rgb; vec2 q = uvv * 2.0 - 1.0; float e = dot(q, q);
        c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))), grey);
        c = mix(c, tint.rgb, tint.a * clamp(0.35 + e * 0.5, 0.0, 1.0)); c *= 1.0 - vig * clamp(e * 0.55 - 0.12, 0.0, 0.85);
        c = clamp(c, 0.0, 1.0);
        if (usePal > 0.5) { vec3 k = floor(c * 31.0 + 0.5); c = texture2D(lut, vec2((k.b * 32.0 + k.r + 0.5) / 1024.0, (k.g + 0.5) / 32.0)).rgb; }
        gl_FragColor = vec4(c, 1.0); }`,
  });
  R.postScene = new THREE.Scene(); const pm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), R.postMat); pm.frustumCulled = false; R.postScene.add(pm);
  R.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  R.spr = new SpriteBatch(900, R.atlasTex); R.scene.add(R.spr.mesh);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(200 * 6), 3).setUsage(THREE.DynamicDrawUsage)); lg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(200 * 6), 3).setUsage(THREE.DynamicDrawUsage));
  R.tracers = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true })); R.tracers.frustumCulled = false; R.scene.add(R.tracers);

  // decal ring buffer
  const DN = 420; R.decalN = DN; R.decalI = 0; R.decalOwner = new Array(DN).fill(null);
  const db = new GeoB(); for (let i = 0; i < DN; i++) db.quad([0, -99, 0], [0, -99, 0], [0, -99, 0], [0, -99, 0], [0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0], 'fx_hole');
  R.decals = db.mesh(R.decalMat); R.decals.frustumCulled = false; R.scene.add(R.decals);

  R.mirrorRT = R.rt(320, 180); R.camRT = R.rt(160, 120);
}
R.rt = (w, h) => new THREE.WebGLRenderTarget(w, h, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: false, stencilBuffer: false });

R.resize = () => {
  const asp = clamp(innerWidth / Math.max(1, innerHeight), 0.8, 2.6), h = G.opts.res, w = Math.round((h * asp) / 2) * 2;
  R.w = w; R.h = h;
  R.r.setSize(w, h, false);
  if (R.main) R.main.dispose();
  R.main = R.rt(w, h); R.postMat.uniforms.src.value = R.main.texture;
  R.mirrorRT.setSize(w, h);
  R.cam.aspect = R.vmCam.aspect = w / h; R.vmCam.updateProjectionMatrix();
};

// ---------------------------------------------------------------- sector meshes
R.sectorMeshes = [];
R.buildSector = (s) => {
  const old = R.sectorMeshes[s.idx];
  if (old) { R.scene.remove(old); old.geometry.dispose(); }
  const W = G.world, b = new GeoB(s.idx), ceil = (q) => (q.swing ? q.openC : q.c), c0 = ceil(s);
  const plane = (name, yf, ny, fx) => {
    const t = Tex[name], V = (l) => l.map((p) => new THREE.Vector2(p[0], p[1]));
    const loops = s.loops.map(V), tris = THREE.ShapeUtils.triangulateShape(loops[0], loops.slice(1)), all = loops.flat(), base = [];
    for (const p of all) base.push(b.vert([p.x, yf(p.x, p.y), p.y], [0, ny, 0], p.x * PPM, p.y * PPM, t, fx || 0));
    for (const f of tris) b.idx.push(base[f[0]], base[f[1]], base[f[2]]);
  };
  plane(s.ft, (x, z) => W.fl(s, x, z), 1, s.ffx);
  if (!s.sky) plane(s.ct, () => c0, -1);
  for (const w of s.walls) {
    const fa = W.fl(s, w.ax, w.az), fb = W.fl(s, w.bx, w.bz), nb = w.nb, n = [w.nx, 0, w.nz], sc = w.top || c0, wt = w.tex || s.wt;
    const seg = (ya0, yb0, ya1, yb1, name, anchor) => {
      if (ya1 - ya0 < 1e-3 && yb1 - yb0 < 1e-3) return;
      if (s.band && ya0 === yb0 && ya1 === yb1 && ya1 > s.band[0] + 1e-3 && name === s.wt && !w.tex) {
        if (ya0 < s.band[0]) { seg(ya0, yb0, s.band[0], s.band[0], name, anchor); ya0 = yb0 = s.band[0]; }
        name = s.band[1]; anchor = s.band[0];
      }
      const t = Tex[name], v = (y) => t.h - (y - anchor) * PPM, u0 = w.u0 * PPM, u1 = (w.u0 + w.len) * PPM;
      b.quad([w.ax, ya1, w.az], [w.bx, yb1, w.bz], [w.bx, yb0, w.bz], [w.ax, ya0, w.az], n, [u0, v(ya1), u1, v(yb1), u1, v(yb0), u0, v(ya0)], name, 0);
    };
    if (!nb) { seg(fa, fb, sc, sc, wt, s.f); continue; }
    const na = W.fl(nb, w.ax, w.az), nbB = W.fl(nb, w.bx, w.bz);
    if (na > fa || nbB > fb) {
      const lt = nb.loT || s.wt;
      seg(fa, fb, Math.max(na, fa), Math.max(nbB, fb), lt, nb.loT ? nb.f - Tex[lt].h / PPM : s.f);
    }
    const facing = nb.walls.find((q) => q.nb === s), nc = Math.max(ceil(nb), facing && facing.top != null ? facing.top : ceil(nb));
    if (nc < sc && !(nb.sky && s.sky)) {
      const ut = nb.upT || wt;
      if (nb.swing) seg(nc, nc, sc, sc, wt, s.f);
      else if (nb.upT) { // moving door leaf: texture rides with it and is centred on the opening
        const t = Tex[ut], reps = Math.max(1, Math.round((w.len * PPM) / t.w)), hh = nb.openC - nb.f;
        const y1 = Math.min(sc, nb.c + hh);
        b.quad([w.ax, y1, w.az], [w.bx, y1, w.bz], [w.bx, nb.c, w.bz], [w.ax, nb.c, w.az], n, [0.02, t.h * (1 - (y1 - nb.c) / hh) + 0.02, t.w * reps - 0.02, t.h * (1 - (y1 - nb.c) / hh) + 0.02, t.w * reps - 0.02, t.h - 0.02, 0.02, t.h - 0.02], ut);
        if (y1 < sc) seg(y1, y1, sc, sc, wt, s.f);
      } else seg(nc, nc, sc, sc, ut, s.f);
    }
  }
  if (s.trim) R.trim(b, s, c0, ceil);
  const m = b.mesh();
  R.sectorMeshes[s.idx] = m; R.scene.add(m);
};
// the windows painted on the facades, given sills, lintels and now and then something on the sill
R.sills = (bar, w, s, top, q) => {
  for (let y = s.band[0], j = 0; y + 3.2 < top; y += 4, j++) for (let i = Math.floor(w.u0 / 4); i * 4 < w.u0 + w.len; i++) for (const u of [0.56, 2.5]) {
    const a = i * 4 + u - w.u0, v = a + 0.94; if (a < 0.15 || v > w.len - 0.15) continue;
    const r = hash2(Math.round(w.ax * 7 + w.az * 13) + i * 31 + u * 2, j * 17 + 3, 9);
    bar(w, a - 0.13, v + 0.13, y + 0.97, y + 1.12, 0.16, q.t); bar(w, a - 0.1, v + 0.1, y + 2.97, y + 3.14, 0.1, q.t); bar(w, a - 0.09, a, y + 1.12, y + 2.97, 0.06, q.t); bar(w, v, v + 0.09, y + 1.12, y + 2.97, 0.06, q.t);
    if (r < 0.16) { bar(w, a + 0.1, v - 0.1, y + 1.12, y + 1.62, 0.42, 'metal'); bar(w, a + 0.16, v - 0.16, y + 1.18, y + 1.56, 0.44, 'grate'); } // an air conditioner
    else if (r < 0.3) { bar(w, a, v, y + 1.12, y + 1.32, 0.24, 'crate'); bar(w, a + 0.05, v - 0.05, y + 1.32, y + 1.5, 0.18, 'greenpaint'); } // a window box
  }
};
// Woodwork, ironwork and stonework that stands out from the walls. To look at only: nothing here stops a boot or a bullet.
//   skirt, rail, cornice, ledge: { t, h, d, y }   strips along the walls, broken by whatever opens in them
//   posts: { t, w, d, every, h }                  uprights against the walls
//   pipes: [{ t, y, r }]                          along the walls, on brackets
//   frame: { t, w, d }                            round doorways
//   beams: { t, w, h, every, dir }                under the ceiling
//   sills: { t }                                  under and over the windows painted on a facade
R.trim = (b, s, c0, ceil) => {
  const W = G.world, T = s.trim, near = (a, c) => Math.abs(a[0] - c[0]) < 0.01 && Math.abs(a[1] - c[1]) < 0.01;
  // a bar along a wall from u to v metres, standing d out from it
  const bar = (w, u, v, y0, y1, d, t) => {
    if (v - u < 0.02 || y1 - y0 < 0.01) return;
    const ax = w.nz, az = -w.nx, sgn = (w.bx - w.ax) * ax + (w.bz - w.az) * az < 0 ? -1 : 1, X = ax * sgn, Z = az * sgn, P = (a, y, o) => [w.ax + X * a + w.nx * o, y, w.az + Z * a + w.nz * o], n = [w.nx, 0, w.nz], q = Tex[t], L = (v - u) * PPM, H = (y1 - y0) * PPM, D = Math.max(1, d * PPM), E = 0.02;
    b.quad(P(u, y1, d), P(v, y1, d), P(v, y0, d), P(u, y0, d), n, [E, E, L - E, E, L - E, H - E, E, H - E], t);
    b.quad(P(u, y1, 0), P(v, y1, 0), P(v, y1, d), P(u, y1, d), [0, 1, 0], [E, E, L - E, E, L - E, D - E, E, D - E], t);
    b.quad(P(u, y0, d), P(v, y0, d), P(v, y0, 0), P(u, y0, 0), [0, -1, 0], [E, E, L - E, E, L - E, D - E, E, D - E], t);
    b.quad(P(u, y1, 0), P(u, y1, d), P(u, y0, d), P(u, y0, 0), [-X, 0, -Z], [E, E, D - E, E, D - E, H - E, E, H - E], t);
    b.quad(P(v, y1, d), P(v, y1, 0), P(v, y0, 0), P(v, y0, d), [X, 0, Z], [E, E, D - E, E, D - E, H - E, E, H - E], t);
    void q;
  };
  const tube = (w, u, v, y, r, off, t) => {
    const ax = (w.bx - w.ax) / w.len, az = (w.bz - w.az) / w.len, L = (v - u) * PPM, N = 6;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU, c = ((i + 1) / N) * TAU, P = (l, g) => [w.ax + ax * l + w.nx * (off + Math.cos(g) * r), y + Math.sin(g) * r, w.az + az * l + w.nz * (off + Math.cos(g) * r)], m = (a + c) / 2, h = (TAU / N) * r * PPM;
      b.quad(P(u, c), P(v, c), P(v, a), P(u, a), [w.nx * Math.cos(m), Math.sin(m), w.nz * Math.cos(m)], [0.02, i * h, L, i * h, L, (i + 1) * h, 0.02, (i + 1) * h], t);
    }
  };
  // outside corners: the strip runs on by its own depth so that the two meet
  const ends = (w, d) => {
    const A = [w.ax, w.az], B = [w.bx, w.bz], dx = (w.bx - w.ax) / w.len, dz = (w.bz - w.az) / w.len; let u = 0, v = w.len;
    for (const q of s.walls) if (q !== w) {
      const far = near([q.ax, q.az], A) || near([q.ax, q.az], B) ? [q.bx, q.bz] : near([q.bx, q.bz], A) || near([q.bx, q.bz], B) ? [q.ax, q.az] : null; if (!far) continue;
      const behind = (far[0] - w.ax) * w.nx + (far[1] - w.az) * w.nz < -0.01; if (!behind) continue; void dx; void dz;
      if (near([q.ax, q.az], A) || near([q.bx, q.bz], A)) u = -d; else v = w.len + d;
    }
    return [u, v];
  };
  for (const w of s.walls) {
    const f = Math.max(W.fl(s, w.ax, w.az), W.fl(s, w.bx, w.bz)), nb = w.nb, top = w.top || c0, open = nb && !nb.swing ? ceil(nb) : nb ? nb.openC : 0, sill = nb ? Math.max(W.fl(nb, w.ax, w.az), W.fl(nb, w.bx, w.bz)) : 0;
    const solid = (y0, y1) => !nb || y0 >= (nb.sky && s.sky ? 1e9 : nb.upT ? nb.openC : open) - 0.01 || (y1 <= sill + 0.01 && sill > f + 0.6);
    const strip = (q, y0, y1) => { if (y1 <= top + 0.01 && y0 >= f - 0.01 && solid(y0, y1)) { const [u, v] = ends(w, q.d); bar(w, u, v, y0, y1, q.d, q.t); } };
    if (T.skirt) strip(T.skirt, f, f + T.skirt.h);
    if (T.rail) strip(T.rail, f + T.rail.y, f + T.rail.y + T.rail.h);
    if (T.cornice) { strip(T.cornice, top - T.cornice.h, top); if (T.cornice.step) strip({ ...T.cornice, d: T.cornice.d * 0.5 }, top - T.cornice.h * 1.6, top - T.cornice.h); }
    if (T.ledge) strip(T.ledge, s.f + T.ledge.y, s.f + T.ledge.y + T.ledge.h);
    if (w.len > 0.6) for (const q of T.pipes || []) { const y = q.y < 0 ? top + q.y : f + q.y; if (y + q.r < top && solid(y - q.r, y + q.r)) { tube(w, 0, w.len, y, q.r, q.r + 0.06, q.t || 'metal'); for (let a = 0.5; a < w.len; a += 2.2) bar(w, a, a + 0.08, y - q.r - 0.05, y + q.r + 0.05, q.r + 0.05, q.k || 'black'); } }
    if (T.posts && !nb && w.len > T.posts.every * 0.8) { const q = T.posts, n = Math.max(1, Math.round(w.len / q.every)); for (let i = 1; i < n; i++) { const a = (w.len * i) / n; bar(w, a - q.w / 2, a + q.w / 2, f, q.h ? f + q.h : top, q.d, q.t); bar(w, a - q.w / 2 - 0.05, a + q.w / 2 + 0.05, f, f + 0.25, q.d + 0.04, q.t); } }
    if (T.sills && !nb && s.band && top > s.band[0] + 1) R.sills(bar, w, s, top, T.sills);
    // a frame round a doorway: on the walls beside it, and over it
    if (T.frame && nb && w.len > 0.7 && w.len < 7 && open < top - 0.1 && open - sill > 1.2 && Math.abs(sill - f) < 1.4 && !nb.in) {
      const q = T.frame, up = nb.upT ? nb.openC : open; bar(w, -q.w, 0, f, up + q.w, q.d, q.t); bar(w, w.len, w.len + q.w, f, up + q.w, q.d, q.t); bar(w, 0, w.len, up, up + q.w, q.d, q.t);
      if (sill > f + 0.3) bar(w, -q.w - 0.06, w.len + q.w + 0.06, sill - 0.08, sill, q.d + 0.08, q.t);
    }
  }
  if (T.beams && !s.sky) {
    const q = T.beams, L = s.loops, xs = L[0].map((p) => p[0]), zs = L[0].map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), ew = q.dir ? q.dir === 'EW' : x1 - x0 < z1 - z0, lo = ew ? z0 : x0, hi = ew ? z1 : x1, n = Math.max(1, Math.round((hi - lo) / q.every));
    for (let i = 1; i < n; i++) {
      const at = lo + ((hi - lo) * i) / n, cuts = []; for (const l of L) for (let k = 0; k < l.length; k++) { const a = l[k], c = l[(k + 1) % l.length], [au, av, cu, cv] = ew ? [a[0], a[1], c[0], c[1]] : [a[1], a[0], c[1], c[0]]; if (av > at !== cv > at) cuts.push(au + ((cu - au) * (at - av)) / (cv - av)); }
      cuts.sort((a, c) => a - c); for (let k = 0; k + 1 < cuts.length; k += 2) { const u = cuts[k], v = cuts[k + 1]; if (ew) b.box(u, c0 - q.h, at - q.w / 2, v, c0, at + q.w / 2, q.t, { skip: 'top' }); else b.box(at - q.w / 2, c0 - q.h, u, at + q.w / 2, c0, v, q.t, { skip: 'top' }); }
    }
  }
};
R.dirty = new Set();
R.touchSector = (s) => { R.dirty.add(s); for (const w of s.walls) if (w.nb) R.dirty.add(w.nb); };

// ---------------------------------------------------------------- decals
R.decal = (name, x, y, z, nx, ny, nz, size, sec, owner = null) => {
  const i = R.decalI; R.decalI = (i + 1) % R.decalN; R.decalOwner[i] = owner;
  const g = R.decals.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.auv, T = g.attributes.atile, I = g.attributes.ainfo, t = Tex[name];
  let rx, ry, rz, ux, uy, uz;
  if (Math.abs(ny) > 0.5) { const a = rnd(TAU); rx = Math.cos(a); ry = 0; rz = Math.sin(a); ux = -rz; uy = 0; uz = rx; } else { rx = nz; ry = 0; rz = -nx; ux = 0; uy = 1; uz = 0; }
  const e = 0.012, h = size / 2, c = [[-1, 1, 0, 0], [1, 1, 1, 0], [1, -1, 1, 1], [-1, -1, 0, 1]];
  for (let k = 0; k < 4; k++) {
    const q = i * 4 + k, [a, b, u, v] = c[k];
    P.setXYZ(q, x + nx * e + (rx * a + ux * b) * h, y + ny * e + (ry * a + uy * b) * h, z + nz * e + (rz * a + uz * b) * h);
    N.setXYZ(q, nx, ny, nz); U.setXY(q, u ? t.w - 0.02 : 0.02, v ? t.h - 0.02 : 0.02); T.setXYZW(q, t.x, t.y, t.w, t.h); I.setXY(q, sec ? sec.idx : 0, 0);
  }
  for (const a of [P, N, U, T, I]) a.needsUpdate = true;
};
R.clearDecals = (owner) => {
  const P = R.decals.geometry.attributes.position; let any = false;
  R.decalOwner.forEach((o, i) => { if (o === owner) { for (let k = 0; k < 4; k++) P.setY(i * 4 + k, -99); R.decalOwner[i] = null; any = true; } });
  if (any) P.needsUpdate = true;
};

// ---------------------------------------------------------------- 3D figures baked to 8-way sprite sheets
const bakeMat = (hex, o = {}) => new THREE.ShaderMaterial({ vertexShader: BAKE_VS, fragmentShader: BAKE_FS, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(hex) }, lit: { value: o.lit || new THREE.Vector3(1, 1, 1) }, bright: { value: o.bright ? 1 : 0 }, stripe: { value: o.stripe || 0 }, spots: { value: o.spots || 0 }, stip: R.stip } });
const PART = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  cyl: (r0, r1, h, n = 10) => new THREE.CylinderGeometry(r0, r1, h, n),
  sph: (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b),
  cone: (r, h, n = 10) => new THREE.ConeGeometry(r, h, n),
  torus: (r, t, a = 6, b = 16) => new THREE.TorusGeometry(r, t, a, b),
};
function part(parent, geo, hex, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, bakeMat(hex, o));
  m.position.set(x, y, z);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scl) m.scale.set(...o.scl);
  parent.add(m);
  return m;
}
const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// fig: {root, pose(frame)}, returns a sheet usable with a SpriteBatch
R.bakeSheet = (fig, frames, dirs, cell, viewH, maxInst = 40, tilt = 0.16) => {
  const rt = R.rt(cell * dirs, cell * frames), sc = new THREE.Scene(); sc.add(fig.root);
  const cam = new THREE.OrthographicCamera(-viewH / 2, viewH / 2, viewH, 0, -20, 20);
  cam.rotation.x = -tilt; cam.position.y = -0.02;
  const r = R.r; r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); rt.scissorTest = true;
  for (let f = 0; f < frames; f++) {
    fig.pose(f);
    for (let d = 0; d < dirs; d++) {
      fig.root.rotation.y = (d / dirs) * TAU;
      rt.viewport.set(d * cell, f * cell, cell, cell); rt.scissor.set(d * cell, f * cell, cell, cell);
      r.setRenderTarget(rt); r.render(sc, cam);
    }
  }
  r.setRenderTarget(null);
  const batch = new SpriteBatch(maxInst, rt.texture); R.scene.add(batch.mesh);
  return { rt, batch, frames, dirs, viewH, add(x, y, z, f, d, light, scale = 1, flash = 0) { const e = 0.0002; batch.add(x, y, z, viewH * scale, viewH * scale, d / dirs + e, f / frames + e, (d + 1) / dirs - e, (f + 1) / frames - e, light[0], light[1], light[2], flash); } };
};
// Which of n directions shows, for something facing yaw, seen along camera yaw
const spriteDir = (yaw, camX, camZ, x, z, n = 8) => {
  let tx = camX - x, tz = camZ - z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
  const fx = fwdX(yaw), fz = fwdZ(yaw), rx = tz, rz = -tx;
  return ((Math.round((Math.atan2(fx * rx + fz * rz, fx * tx + fz * tz) / TAU) * n) % n) + n) % n;
};

// ---------------------------------------------------------------- frame
R.setView = (cam, x, y, z, yaw, pitch, roll, vfov, shear) => {
  cam.position.set(x, y, z); cam.fov = vfov; cam.rotation.set(shear ? 0 : pitch, yaw, roll); cam.updateProjectionMatrix();
  if (shear) { cam.projectionMatrix.elements[9] = cam.projectionMatrix.elements[5] * Math.tan(pitch); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
  cam.updateMatrixWorld(true);
};
R.renderMirror = (m) => {
  // Reflect the camera through the mirror plane and draw the world again, clipped to our side of it.
  const { x, z, nx, nz } = m, c = R.cam, d = -(nx * x + nz * z), mc = R.mirrorCam || (R.mirrorCam = new THREE.PerspectiveCamera());
  const M = new THREE.Matrix4().set(1 - 2 * nx * nx, 0, -2 * nx * nz, -2 * nx * d, 0, 1, 0, 0, -2 * nx * nz, 0, 1 - 2 * nz * nz, -2 * nz * d, 0, 0, 0, 1);
  mc.matrixAutoUpdate = false; mc.matrix.multiplyMatrices(M, c.matrixWorld); mc.matrixWorld.copy(mc.matrix); mc.matrixWorldInverse.copy(mc.matrixWorld).invert();
  mc.projectionMatrix.copy(c.projectionMatrix); mc.projectionMatrixInverse.copy(c.projectionMatrixInverse);
  R.shared.clip.value.set(nx, 0, nz, d - 0.01);
  R.r.setRenderTarget(R.mirrorRT); R.r.clear(); R.r.render(R.scene, mc);
  R.shared.clip.value.set(0, 0, 0, 1);
};
R.updateSectorLights = () => {
  const T = G.time;
  for (const s of G.world.sectors) {
    let k = s.on ? 1 : 0.16;
    if (s.on && s.fx === 'flicker') k = Math.sin(T * 13 + s.idx) + Math.sin(T * 29) > 1.1 ? 0.45 : 1;
    if (s.on && s.fx === 'pulse') k = 0.8 + 0.2 * Math.sin(T * 2.2);
    s.lightMul = damp(s.lightMul, k, 24, 1 / 60);
    let c = s.lightBase;
    if (s.on && s.fx === 'disco') { const h = Math.floor(T * 2.13) % 5; c = [[0.75, 0.35, 0.8], [0.35, 0.55, 0.9], [0.85, 0.5, 0.3], [0.4, 0.8, 0.5], [0.85, 0.35, 0.5]][h]; }
    for (let i = 0; i < 3; i++) { s.lightCur[i] = c[i] * s.lightMul + (s.sky ? R.bolt || 0 : 0); R.secData[s.idx * 4 + i] = clamp(s.lightCur[i] * 127.5, 0, 255); }
    R.secData[s.idx * 4 + 3] = 255;
  }
  R.secTex.needsUpdate = true;
};
R.uploadLights = (lights, ex, ez) => {
  const L = lights.filter((l) => l.r > 0 && l.k > 0.01 && Math.hypot(l.x - ex, l.z - ez) < 42);
  for (const l of L) l._d = Math.hypot(l.x - ex, l.z - ez) - l.r * 1.5 - (l.pri || 0);
  L.sort((a, b) => a._d - b._d);
  const n = Math.min(MAX_LIGHTS, L.length);
  for (let i = 0; i < n; i++) { const l = L[i]; R.shared.lp.value[i].set(l.x, l.y, l.z, l.r); R.shared.lc.value[i].set(l.c[0] * l.k, l.c[1] * l.k, l.c[2] * l.k); }
  R.shared.ln.value = n;
};
