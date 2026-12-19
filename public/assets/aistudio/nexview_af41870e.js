/* NexView — live 3D cosmetic viewer of the Nex Client website.
 * One shared WebGL context renders every preview on the page (each preview copies its picture into its own 2D canvas),
 * so a shop full of cards costs one GL context. The models and their animation are ported 1:1 from the client
 * (Showroom / Wings / AngelWings / BatWings / Pet): what you see here is what the game draws.
 *   NexView.view(element, spec, opts) -> handle { destroy(), reset() }
 *   spec = { kind:'cape', id } | { kind:'cape', img:url } | { kind:'wing', id } | { kind:'pet' }
 */
'use strict';
(() => {
const BASE = 'assets/cos/';
const PI = Math.PI;
const NV = { supported: false };
window.NexView = NV;

/* ------------------------------------------------------------ GL setup */
let glc, gl, gl2 = false, prog, loc = {}, ibuf, aniso = null;
const VS = `
attribute vec3 aPos; attribute vec2 aUV; attribute vec3 aNrm; attribute vec4 aCol; attribute float aExt;
uniform mat4 uView, uProj;
uniform float uPix; uniform vec4 uP0, uP1, uP2;
varying vec2 vUV; varying vec3 vN; varying vec4 vCol; varying vec3 vVP; varying float vWall;
void main() {
  vec3 p = aPos, n = aNrm; float shade = 1.0; vWall = 0.0;
  if (uPix > 0.5) {
    // Angel / Batman wings (AngelWings.build / BatWings.build): every vertex turns around the hinge, the tip lags behind the root
    float sg = aExt > 0.5 ? 1.0 : -1.0;
    float u = sg * aPos.x - 1.0;
    float k = clamp(u / 29.0, 0.0, 1.15);
    float ph = uP0.x - uP0.w * k - 0.45 * clamp(-aPos.y / 14.0, -1.0, 1.0);
    float phi = uP0.z + uP0.y * (1.0 - uP1.x * (1.0 - k)) * sin(ph);
    float c = cos(phi), s = sin(phi);
    float uu = u * c - aPos.z * s, zz = u * s + aPos.z * c;
    float lift = uP1.y + uP1.z * cos(ph - 0.9);
    float yy = aPos.y + (uu + 1.0) * lift;
    p = vec3(sg * (1.0 + uu) * uP2.x, uP2.y + uP1.w + yy * uP2.x, uP2.z + zz * uP2.x);
    float nu = sg * aNrm.x, nuR = nu * c - aNrm.z * s, nzR = nu * s + aNrm.z * c;
    n = normalize(vec3(sg * nuR, aNrm.y, nzR));
    shade = 0.86 + 0.14 * max(0.0, dot(n, vec3(0.30, 0.83, -0.47)));
    if (abs(aNrm.z) < 0.5) { shade *= 0.82; vWall = 1.0; }
  }
  vec4 vp = uView * vec4(p, 1.0);
  vVP = vp.xyz; vN = (uView * vec4(n, 0.0)).xyz; vUV = aUV; vCol = vec4(aCol.rgb * shade, aCol.a);
  gl_Position = uProj * vp;
}`;
const FS = `
precision highp float;
uniform sampler2D uTex; uniform float uTexOn, uAdd, uLit, uFace;
varying vec2 vUV; varying vec3 vN; varying vec4 vCol; varying vec3 vVP; varying float vWall;
void main() {
  vec3 n = normalize(vN), V = normalize(-vVP);
  float facing = dot(n, V);
  if (facing < -0.02) discard;                                  // back faces (by the quad's own outward normal, like the client's viewer)
  vec4 c = vCol;
  if (uTexOn > 0.5) {
    vec4 t = texture2D(uTex, vUV);
    if (uAdd < 0.5 && t.a < 0.5) discard;
    c = vec4(c.rgb * t.rgb, uAdd > 0.5 ? t.a * c.a : 1.0);
  }
  if (uAdd > 0.5) { gl_FragColor = vec4(c.rgb * c.a, 0.0); return; }
  // the client's showroom light: key light from the upper left / front of the camera, plus a soft violet rim from behind
  float SG = 0.5 + 0.5 * max(0.0, dot(n, normalize(vec3(-0.35, 0.55, 0.75))));
  float g = 1.0 - uLit + uLit * min(1.06, 0.60 + 0.46 * SG);
  float rim = pow(clamp(1.0 - max(facing, 0.0), 0.0, 1.0), 3.0) * uLit;
  vec3 col = c.rgb * g + vec3(0.55, 0.32, 1.0) * rim * 0.22;
  gl_FragColor = vec4(col, 1.0);
}`;

function initGL() {
  if (gl) return true;
  try {
    glc = document.createElement('canvas'); glc.width = 512; glc.height = 512;
    const o = { antialias: true, alpha: true, premultipliedAlpha: true, depth: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    gl = glc.getContext('webgl2', o); gl2 = !!gl;
    if (!gl) gl = glc.getContext('webgl', o) || glc.getContext('experimental-webgl', o);
    if (!gl) return false;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    ['aPos', 'aUV', 'aNrm', 'aCol', 'aExt'].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    ['uView', 'uProj', 'uPix', 'uP0', 'uP1', 'uP2', 'uTex', 'uTexOn', 'uAdd', 'uLit', 'uFace'].forEach(n => (loc[n] = gl.getUniformLocation(prog, n)));
    gl.uniform1i(loc.uTex, 0);
    // shared index buffer: quads -> two triangles
    const MAXQ = 16000, idx = new Uint16Array(MAXQ * 6);
    for (let q = 0; q < MAXQ; q++) { const o2 = q * 6, v = q * 4; idx[o2] = v; idx[o2 + 1] = v + 1; idx[o2 + 2] = v + 2; idx[o2 + 3] = v; idx[o2 + 4] = v + 2; idx[o2 + 5] = v + 3; }
    ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.clearColor(0, 0, 0, 0);
    return true;
  } catch (e) { console.warn('NexView', e); gl = null; return false; }
}
NV.supported = location.protocol !== 'file:' && (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();

/* ------------------------------------------------------------ textures */
const pot = n => (n & (n - 1)) === 0;
/** Pixel-art texture: enlarged with nearest neighbour first (crisp texels), then smooth mipmaps for the far-away look. */
function makeTex(src, up, smooth) {
  let s = src;
  const w = (src.videoWidth || src.naturalWidth || src.width), h = (src.videoHeight || src.naturalHeight || src.height);
  if (up > 1) {
    const c = document.createElement('canvas'); c.width = w * up; c.height = h * up;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = !!smooth; x.drawImage(src, 0, 0, c.width, c.height); s = c;
  }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s);
  texParams(s.width, s.height);
  return t;
}
function texParams(w, h) {
  const mip = gl2 || (pot(w) && pot(h));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
  else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  if (aniso && mip) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}
const imgCache = {};
function loadImg(url) {
  if (!imgCache[url]) imgCache[url] = new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = url; });
  return imgCache[url];
}
const texCache = {};
/* v1.0.9: the mannequin wears the real default Steve skin, fetched like the avatars (mc-heads.net); an old 64 x 32 skin is widened to
 * 64 x 64 (left arm and leg copied from the right ones). If it cannot be loaded, the bundled skin is used. */
function steveTex() {
  const key = 'steve|8';
  if (texCache[key]) return texCache[key];
  const o = texCache[key] = { t: null, err: false };
  const load = url => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = url; });
  o.p = load('https://mc-heads.net/skin/MHF_Steve').then(i => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(i, 0, 0, 64, i.height === 32 ? 32 : 64);
    if (i.height === 32) { g.drawImage(c, 0, 16, 16, 16, 16, 48, 16, 16); g.drawImage(c, 40, 16, 16, 16, 32, 48, 16, 16); }
    g.getImageData(0, 0, 1, 1);                                        // throws if the picture may not be used (then: the bundled skin)
    o.t = makeTex(c, 8, false); o.img = c;
  }).catch(() => loadImg(BASE + 'skin.png').then(i => { o.t = makeTex(i, 8, false); o.img = i; }).catch(() => { o.err = true; }));
  return o;
}
function tex(url, up, smooth) {
  const key = url + '|' + up;
  if (!texCache[key]) texCache[key] = { t: null, err: false, p: loadImg(url).then(i => { texCache[key].t = makeTex(i, up, smooth); texCache[key].img = i; }).catch(() => { texCache[key].err = true; }) };
  return texCache[key];
}

/* cape videos: one shared <video> per cape, kept on screen (1 px) so the browser keeps playing it; its picture is uploaded when a new frame arrives */
let vhold;
const vids = {};
function capeVideo(id) {
  if (vids[id]) return vids[id];
  if (!vhold) { vhold = document.createElement('div'); vhold.setAttribute('aria-hidden', 'true'); vhold.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none;z-index:0'; document.body.appendChild(vhold); }
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto';
  v.style.cssText = 'width:2px;height:2px';
  v.src = BASE + id + '.mp4';
  vhold.appendChild(v);
  const o = { v, t: null, dirty: true, live: false, poster: tex(BASE + id + '.jpg', 1), edge: [0.25, 0.2, 0.4] };
  fetch(BASE + id + '.json').then(r => r.json()).then(j => { const e = j.edge | 0; o.edge = mixEdge(e); }).catch(() => {});
  const kick = () => v.play().then(() => (o.live = true)).catch(() => {});
  kick(); document.addEventListener('pointerdown', kick, { once: true, passive: true });
  if (v.requestVideoFrameCallback) { const cb = () => { o.dirty = true; v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); }
  vids[id] = o;
  return o;
}
function mixEdge(e) {               // Showroom.addCape: the edge colour, a little lighter and cooler
  const r = ((e >> 16) & 255) / 255, g = ((e >> 8) & 255) / 255, b = (e & 255) / 255;
  return [r * 0.8 + 0.533 * 0.2, g * 0.8 + 0.533 * 0.2, b * 0.8 + 0.667 * 0.2];
}
function videoTex(o) {
  const v = o.v;
  if (v.readyState < 2 || !v.videoWidth) return o.poster.t;
  if (!o.t) { o.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); texParams(v.videoWidth, v.videoHeight); o.dirty = false; o.at = v.currentTime; return o.t; }
  if (o.dirty || (!v.requestVideoFrameCallback && v.currentTime !== o.at)) {
    gl.bindTexture(gl.TEXTURE_2D, o.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
    if (gl2) gl.generateMipmap(gl.TEXTURE_2D);
    o.dirty = false; o.at = v.currentTime;
  }
  return o.t;
}

/* ------------------------------------------------------------ geometry batches: 13 floats per vertex (pos3 uv2 nrm3 col4 ext1) */
const FPV = 13;
class Batch {
  constructor(cap) { this.d = new Float32Array(cap * 4 * FPV); this.n = 0; this.buf = null; this.dirty = true; }
  clear() { this.n = 0; this.dirty = true; }
  /** p = 12 floats (4 corners), uv = 8 floats (normalised), n = normal, c = [r,g,b,a] */
  quad(p, uv, nx, ny, nz, c, ext) {
    if ((this.n + 1) * 4 * FPV > this.d.length) { const d2 = new Float32Array(this.d.length * 2); d2.set(this.d); this.d = d2; }
    let o = this.n * 4 * FPV;
    for (let i = 0; i < 4; i++) {
      const d = this.d;
      d[o] = p[i * 3]; d[o + 1] = p[i * 3 + 1]; d[o + 2] = p[i * 3 + 2];
      d[o + 3] = uv ? uv[i * 2] : 0; d[o + 4] = uv ? uv[i * 2 + 1] : 0;
      d[o + 5] = nx; d[o + 6] = ny; d[o + 7] = nz;
      d[o + 8] = c[0]; d[o + 9] = c[1]; d[o + 10] = c[2]; d[o + 11] = c[3]; d[o + 12] = ext || 0;
      o += FPV;
    }
    this.n++; this.dirty = true;
  }
  upload() {
    if (!this.buf) this.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    if (this.dirty) { gl.bufferData(gl.ARRAY_BUFFER, this.d.subarray(0, this.n * 4 * FPV), gl.DYNAMIC_DRAW); this.dirty = false; }
  }
}

/* 3x4 affine matrix, post-multiplying like glTranslate / glRotate (Wings.M and Pet's stack use the same convention) */
class M {
  constructor() { this.a = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; }
  copy() { const m = new M(); m.a = this.a.slice(); return m; }
  mul(b) { const a = this.a, r = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); this.a = r; return this; }
  tr(x, y, z) { return this.mul([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); }
  sc(x, y, z) { return this.mul([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); }
  rx(t) { if (!t) return this; const c = Math.cos(t), s = Math.sin(t); return this.mul([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); }
  ry(t) { if (!t) return this; const c = Math.cos(t), s = Math.sin(t); return this.mul([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); }
  rz(t) { if (!t) return this; const c = Math.cos(t), s = Math.sin(t); return this.mul([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); }
  pt(x, y, z, o, i) { const a = this.a; o[i] = a[0] * x + a[1] * y + a[2] * z + a[3]; o[i + 1] = a[4] * x + a[5] * y + a[6] * z + a[7]; o[i + 2] = a[8] * x + a[9] * y + a[10] * z + a[11]; }
  dir(x, y, z) { const a = this.a; const nx = a[0] * x + a[1] * y + a[2] * z, ny = a[4] * x + a[5] * y + a[6] * z, nz = a[8] * x + a[9] * y + a[10] * z, l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; }
}
const P12 = new Array(12), WHITE = [1, 1, 1, 1];

/* ------------------------------------------------------------ the mannequin (Showroom.buildBody, modern wide skin, both layers) */
const U = 0.9375 / 16, NECK_Y = 1.5078125 * 0.9375;
function skinBox(B, cx, cy, cz, w, h, d, infl, u, v) {
  const X = w / 2 + infl, Y = h / 2 + infl, Z = d / 2 + infl;
  const f = [
    [[X, Y, -Z], [-X, Y, -Z], [-X, -Y, -Z], [X, -Y, -Z]], [[-X, Y, Z], [X, Y, Z], [X, -Y, Z], [-X, -Y, Z]],
    [[X, Y, Z], [X, Y, -Z], [X, -Y, -Z], [X, -Y, Z]], [[-X, Y, -Z], [-X, Y, Z], [-X, -Y, Z], [-X, -Y, -Z]],
    [[X, Y, Z], [-X, Y, Z], [-X, Y, -Z], [X, Y, -Z]], [[X, -Y, -Z], [-X, -Y, -Z], [-X, -Y, Z], [X, -Y, Z]]];
  const rect = [[u + d, v + d, u + d + w, v + d + h], [u + 2 * d + w, v + d, u + 2 * d + 2 * w, v + d + h], [u, v + d, u + d, v + d + h],
    [u + d + w, v + d, u + 2 * d + w, v + d + h], [u + d, v, u + d + w, v + d], [u + d + w, v, u + d + 2 * w, v + d]];
  const nn = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  const A = [0, 1, 1, 0], Bv = [0, 0, 1, 1];
  for (let face = 0; face < 6; face++) {
    const r = rect[face], u1 = r[0] / 64, v1 = r[1] / 64, u2 = r[2] / 64, v2 = r[3] / 64, c = f[face], uv = [];
    for (let k = 0; k < 4; k++) { P12[k * 3] = (cx + c[k][0]) * U; P12[k * 3 + 1] = NECK_Y + (cy + c[k][1]) * U; P12[k * 3 + 2] = (cz + c[k][2]) * U; uv.push(u1 + (u2 - u1) * A[k], v1 + (v2 - v1) * Bv[k]); }
    B.quad(P12, uv, nn[face][0], nn[face][1], nn[face][2], WHITE);
  }
}
function buildBody(B) {
  B.clear();
  skinBox(B, 0, -6, 0, 8, 12, 4, 0, 16, 16); skinBox(B, 6, -6, 0, 4, 12, 4, 0, 40, 16); skinBox(B, -6, -6, 0, 4, 12, 4, 0, 32, 48);
  skinBox(B, 2, -18, 0, 4, 12, 4, 0, 0, 16); skinBox(B, -2, -18, 0, 4, 12, 4, 0, 16, 48);
  skinBox(B, 0, -6, 0, 8, 12, 4, 0.25, 16, 32); skinBox(B, 6, -6, 0, 4, 12, 4, 0.25, 40, 32); skinBox(B, -6, -6, 0, 4, 12, 4, 0.25, 48, 48);
  skinBox(B, 2, -18, 0, 4, 12, 4, 0.25, 0, 32); skinBox(B, -2, -18, 0, 4, 12, 4, 0.25, 0, 48);
  skinBox(B, 0, 4, 0, 8, 8, 8, 0, 0, 0); skinBox(B, 0, 4, 0, 8, 8, 8, 0.5, 32, 0);
}

/* ------------------------------------------------------------ cape: the 10 x 16 x 1 plate (Showroom.addCape), alone, upright */
function buildCape(Bt, Be, layout, edge) {
  Bt.clear(); Be.clear();
  const xs = [-5, 5], H = 16, Zb = 0.5, Zf = -0.5;
  const q = (pts, uv, n, c, B) => { for (let k = 0; k < 4; k++) { P12[k * 3] = pts[k][0] * U; P12[k * 3 + 1] = (pts[k][1] + 8) * U; P12[k * 3 + 2] = pts[k][2] * U; } B.quad(P12, uv, n[0], n[1], n[2], c); };
  const outside = [[-5, 0, Zb], [5, 0, Zb], [5, -H, Zb], [-5, -H, Zb]], inside = [[5, 0, Zf], [-5, 0, Zf], [-5, -H, Zf], [5, -H, Zf]];
  const L = [[-5, 0, Zf], [-5, 0, Zb], [-5, -H, Zb], [-5, -H, Zf]], R = [[5, 0, Zb], [5, 0, Zf], [5, -H, Zf], [5, -H, Zb]];
  const T = [[-5, 0, Zf], [5, 0, Zf], [5, 0, Zb], [-5, 0, Zb]], Bo = [[-5, -H, Zb], [5, -H, Zb], [5, -H, Zf], [-5, -H, Zf]];
  if (!layout) {
    // built-in cape: outside picture, inside = the same picture mirrored and darker (uFace + alpha 0.98 marks it), edges = edge colour
    q(outside, [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, 1], [1, 1, 1, 1], Bt);
    q(inside, [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, -1], [0.6, 0.6, 0.6, 1], Bt);
    const e = [edge[0], edge[1], edge[2], 1];
    q(L, null, [-1, 0, 0], e, Be); q(R, null, [1, 0, 0], e, Be); q(T, null, [0, 1, 0], e, Be); q(Bo, null, [0, -1, 0], e, Be);
  } else {
    // a real 64 x 32 cape texture: the vanilla ModelBox layout of the cape box (outside = 1,1 .. 11,17, inside = 12,1 .. 22,17)
    const r = (u1, v1, u2, v2) => [u1 / 64, v1 / 32, u2 / 64, v1 / 32, u2 / 64, v2 / 32, u1 / 64, v2 / 32];
    q(outside, r(1, 1, 11, 17), [0, 0, 1], WHITE, Bt); q(inside, r(12, 1, 22, 17), [0, 0, -1], WHITE, Bt);
    q(L, r(0, 1, 1, 17), [-1, 0, 0], WHITE, Bt); q(R, r(11, 1, 12, 17), [1, 0, 0], WHITE, Bt);
    q(T, r(1, 0, 11, 1), [0, 1, 0], WHITE, Bt); q(Bo, r(11, 0, 21, 1), [0, -1, 0], WHITE, Bt);
  }
}

/* ------------------------------------------------------------ Ender Dragon wings (Wings.build, dragon preset, flutter 0) */
const PXW = 0.22 / 16, W_AX = 7, W_AY = 1.38, W_AZ = 0.19, HANG = -1.28;
function faceRects(w, h, d, u, v) {
  return [[u + d + w, v + d, u + d + w + d, v + d + h], [u, v + d, u + d, v + d + h], [u + d, v, u + d + w, v + d],
    [u + d + w, v, u + d + w + w, v + d], [u + d, v + d, u + d + w, v + d + h], [u + d + w + d, v + d, u + d + w + d + w, v + d + h]];
}
const CIDX = [[5, 1, 2, 6], [0, 4, 7, 3], [5, 4, 0, 1], [2, 3, 7, 6], [1, 0, 3, 2], [4, 5, 6, 7]], CNN = [[1, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]];
function wbone(B, m, x, y, z, w, h, d, u, v) {
  const x1 = x + w, y1 = y + h, z1 = z + d;
  const c = [[x, y, z], [x1, y, z], [x1, y1, z], [x, y1, z], [x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]];
  const rect = faceRects(w, h, d, u, v);
  for (let f = 0; f < 6; f++) {
    for (let i = 0; i < 4; i++) { const p = c[CIDX[f][i]]; m.pt(p[0], p[1], p[2], P12, i * 3); }
    const [u1, v1, u2, v2] = rect[f].map(t => t / 256);
    const n = m.dir(CNN[f][0], CNN[f][1], CNN[f][2]);
    B.quad(P12, [u2, v1, u1, v1, u1, v2, u2, v2], n[0], n[1], n[2], WHITE);
  }
}
function wskin(B, m, vOff) {
  const e = 0.5 / 56, as = [0, 1, 1, 0], bs = [0, 0, 1, 1];
  for (let face = 0; face < 2; face++) {
    const uv = [];
    for (let k = 0; k < 4; k++) {
      const a = as[k], b = bs[k], ea = e + a * (1 - 2 * e), eb = e + b * (1 - 2 * e);
      m.pt(-56 * a, 0, 2 + 56 * b, P12, k * 3);
      uv.push(56 * (1 - ea) / 256, (144 + vOff - 56 * eb) / 256);
    }
    const n = m.dir(0, face === 0 ? -1 : 1, 0);
    B.quad(P12, uv, n[0], n[1], n[2], WHITE);
  }
}
function dragonWings(B, t) {
  B.clear();
  const phase = t * 2 * PI * 0.85, amp = 0.9, lift = -0.30, fold = 0;
  const k = PXW * 0.65;
  const rx = HANG + (0.125 - Math.cos(phase) * 0.2 * amp) * 0.7 + fold * 0.25;
  const ry = 0.22 + fold * 0.45;
  const rz = 0.20 + lift * 0.6 - fold * 0.30 + Math.sin(phase) * 0.42 * amp;
  const tz = -(Math.sin(phase + 2) + 0.5) * 0.45 * (0.55 + 0.45 * amp) - 0.18 - fold * 0.55;
  for (let s = 0; s < 2; s++) {
    const root = new M().tr(0, W_AY, W_AZ).sc(k, k, k).sc(s === 0 ? -1 : 1, -1, 1);
    const w = root.copy().tr(-W_AX, 0, 0).rz(rz).ry(ry).rx(rx);
    wbone(B, w, -56, -4, -4, 56, 8, 8, 112, 88); wskin(B, w, 0);
    const tt = w.copy().tr(-56, 0, 0).rz(tz);
    wbone(B, tt, -56, -2, -2, 56, 4, 4, 112, 136); wskin(B, tt, 56);
  }
}

/* ------------------------------------------------------------ Angel / Batman wings: the client's static pixel-art model, animated in the vertex shader */
const PIX = {
  wing_angel: { file: 'angel', S: 0.030, AY: 1.28, AZ: 0.23, A: 0.52, psi: 0.34, lag: 0.35, rate: 1.35, size: 1.25 },
  wing_bat: { file: 'bat', S: 0.042, AY: 1.30, AZ: 0.22, A: 0.46, psi: 0.30, lag: 0.55, rate: 1.0, size: 0.80 }
};
const pixMesh = {};
function loadPix(id) {
  if (pixMesh[id]) return pixMesh[id];
  const o = { B: null, tex: tex(BASE + PIX[id].file + '.png', 8, false) };
  o.p = fetch(BASE + PIX[id].file + '.bin').then(r => r.arrayBuffer()).then(buf => {
    const dv = new DataView(buf), n = dv.getInt32(0, true), f = new Float32Array(buf, 4, n * 24);
    const B = new Batch(n);
    for (let q = 0; q < n; q++) {
      const o2 = q * 24, uv = [];
      for (let v = 0; v < 4; v++) { P12[v * 3] = f[o2 + v * 5]; P12[v * 3 + 1] = f[o2 + v * 5 + 1]; P12[v * 3 + 2] = f[o2 + v * 5 + 2]; uv.push(f[o2 + v * 5 + 3] / 256, f[o2 + v * 5 + 4] / 256); }
      B.quad(P12, uv, f[o2 + 20], f[o2 + 21], f[o2 + 22], WHITE, f[o2 + 23]);
    }
    o.B = B;
  }).catch(() => {});
  pixMesh[id] = o;
  return o;
}

/* ------------------------------------------------------------ the mini Ender Dragon (Pet.build), alone at the origin */
const PETPX = 0.0024, SWEEP = 0.85, FLAP = 1.05;
const pet = { m: null, st: [], B: null, E: null, T: 0 };
function pId() { pet.m = new M(); pet.st.length = 0; }
function pPush() { pet.st.push(pet.m.a.slice()); }
function pPop() { pet.m.a = pet.st.pop(); }
function part(px, py, pz, ax, ay, az) { pet.m.tr(px, py, pz).rz(az).ry(ay).rx(ax); }
const CS = [
  [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], [[1, -1, 1], [-1, -1, 1], [-1, 1, 1], [1, 1, 1]],
  [[-1, -1, 1], [-1, -1, -1], [-1, 1, -1], [-1, 1, 1]], [[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1]],
  [[-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]];
const PN = [[0, 0, -1], [0, 0, 1], [-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0]];
function tbox(B, x, y, z, w, h, d, u, v, mirror, col) {
  const X = w / 2, Y = h / 2, Z = d / 2, cx = x + X, cy = y + Y, cz = z + Z, W = w | 0, H = h | 0, D = d | 0;
  const r = [[u + D, v + D, u + D + W, v + D + H], [u + 2 * D + W, v + D, u + 2 * D + 2 * W, v + D + H], [u, v + D, u + D, v + D + H],
    [u + D + W, v + D, u + 2 * D + W, v + D + H], [u + D, v, u + D + W, v + D], [u + D + W, v, u + D + 2 * W, v + D]];
  for (let f = 0; f < 6; f++) {
    if (h === 0 && f < 4) continue;
    const rect = mirror && f === 2 ? r[3] : mirror && f === 3 ? r[2] : r[f];
    const iu = Math.min(0.4, Math.abs(rect[2] - rect[0]) * 0.25), iv = Math.min(0.4, Math.abs(rect[3] - rect[1]) * 0.25);
    let u1 = (rect[0] + iu) / 256, v1 = (rect[1] + iv) / 256, u2 = (rect[2] - iu) / 256, v2 = (rect[3] - iv) / 256;
    if (mirror) { const t = u1; u1 = u2; u2 = t; }
    for (let k = 0; k < 4; k++) pet.m.pt(cx + CS[f][k][0] * X, cy + CS[f][k][1] * Y, cz + CS[f][k][2] * Z, P12, k * 3);
    const n = pet.m.dir(PN[f][0], PN[f][1], PN[f][2]);
    B.quad(P12, [u1, v1, u2, v1, u2, v2, u1, v2], n[0], n[1], n[2], col);
  }
}
const S = (w, p) => Math.sin(pet.T * w + p), C = (w, p) => Math.cos(pet.T * w + p);
function pwing(B, left, f11) {
  pPush();
  if (left) pet.m.sc(-1, 1, 1);
  const ax = 0.125 - Math.cos(f11) * 0.2, ay = SWEEP, az = (Math.sin(f11) + 0.125) * 0.8, tipZ = -(Math.sin(f11 + 2.0) + 0.5) * 0.75;
  part(-12, 5, 2, ax, ay, az);
  tbox(B, -56, -4, -4, 56, 8, 8, 112, 88, false, WHITE); tbox(B, -56, 0, 2, 56, 0, 56, -56, 88, false, WHITE);
  pPush(); part(-56, 0, 0, 0, 0, tipZ);
  tbox(B, -56, -2, -2, 56, 4, 4, 112, 136, false, WHITE); tbox(B, -56, 0, 2, 56, 0, 56, -56, 144, false, WHITE);
  pPop(); pPop();
}
function pleg(B, left, front, a, tip, foot) {
  pPush();
  if (left) pet.m.sc(-1, 1, 1);
  if (front) {
    part(-12, 20, 2, a, 0, 0); tbox(B, -4, -4, -4, 8, 24, 8, 112, 104, false, WHITE);
    part(0, 20, -1, tip, 0, 0); tbox(B, -3, -1, -3, 6, 24, 6, 226, 138, false, WHITE);
    part(0, 23, 0, foot, 0, 0); tbox(B, -4, 0, -12, 8, 4, 16, 144, 104, false, WHITE);
  } else {
    part(-16, 16, 42, a, 0, 0); tbox(B, -8, -4, -4, 16, 32, 16, 0, 0, false, WHITE);
    part(0, 32, -4, tip, 0, 0); tbox(B, -6, -2, 0, 12, 32, 12, 196, 0, false, WHITE);
    part(0, 31, 4, foot, 0, 0); tbox(B, -9, 0, -20, 18, 6, 24, 112, 0, false, WHITE);
  }
  pPop();
}
function phead(B, jaw, col) {
  tbox(B, -6, -1, -24, 12, 5, 16, 176, 44, false, col); tbox(B, -8, -8, -10, 16, 16, 16, 112, 30, false, col);
  tbox(B, -5, -12, -4, 2, 4, 6, 0, 0, true, col); tbox(B, -5, -3, -22, 2, 2, 4, 112, 0, true, col);
  tbox(B, 3, -12, -4, 2, 4, 6, 0, 0, false, col); tbox(B, 3, -3, -22, 2, 2, 4, 112, 0, false, col);
  pPush(); part(0, 4, -8, jaw, 0, 0); tbox(B, -6, 0, -16, 12, 4, 16, 176, 65, false, col); pPop();
}
function buildPet(B, E, t) {
  B.clear(); E.clear(); pet.T = t;
  let ph = t * FLAP; ph -= Math.floor(ph); const phi = ph * 2 * PI;
  let f1 = Math.sin(phi - 1.0) + 1.0; f1 = (f1 * f1 + f1 * 2) * 0.05;
  const hy = 0.030 * S(1.15, 0) + 0.011 * S(2.7, 1.3), hx = 0.024 * S(0.61, 0.4), hz = 0.028 * S(0.83, 2.1);
  const roar = Math.pow(Math.max(0, Math.sin(t * 0.67 + 0.8)), 14);
  const pitch = 0.075 * C(1.15, 0) - 0.05 * roar, roll = 0.085 * C(0.61, 0.4), yaw = 0.05 * S(0.37, 0.9);
  pId();
  pet.m.tr(hx, hy, hz).ry(yaw).rx(pitch).rz(roll);
  pet.m.sc(PETPX, PETPX, PETPX).sc(-1, -1, 1);
  pet.m.tr(0, f1 * 16 * 0.9, 0).rx(f1 * 2 * PI / 180);
  pet.m.tr(0, -16, -24);
  tbox(B, -12, 4, -8, 24, 24, 64, 0, 0, false, WHITE);
  tbox(B, -1, -2, -2, 2, 6, 12, 220, 53, false, WHITE); tbox(B, -1, -2, 18, 2, 6, 12, 220, 53, false, WHITE); tbox(B, -1, -2, 38, 2, 6, 12, 220, 53, false, WHITE);
  pwing(B, false, phi); pwing(B, true, phi);
  for (let j = 0; j < 2; j++) { const l = j === 1; pleg(B, l, true, 1.3 + f1 * 0.1, -0.5 - f1 * 0.1, 0.75 + f1 * 0.1); pleg(B, l, false, 1.0 + f1 * 0.1, 0.5 + f1 * 0.1, 0.75 + f1 * 0.1); }
  const look = 0.04 * S(0.31, 0.2);
  let y = 20, z = -12, x = 0;
  for (let i = 0; i < 5; i++) {
    const ax = Math.cos(i * 0.45 + phi) * 0.15 - 0.30 + 0.075 * i - 0.10 * roar, ay = look * (i + 1) / 6;
    pPush(); part(x, y, z, ax, ay, 0);
    tbox(B, -5, -5, -5, 10, 10, 10, 192, 104, false, WHITE); tbox(B, -1, -9, -3, 2, 4, 6, 48, 0, false, WHITE);
    pPop();
    y += Math.sin(ax) * 10; z -= Math.cos(ay) * Math.cos(ax) * 10; x -= Math.sin(ay) * Math.cos(ax) * 10;
  }
  const jaw = 0.03 + (Math.sin(phi) + 1.0) * 0.06 + 0.55 * roar, hp = 0.06 - 0.30 * roar + 0.04 * S(1.9, 0.5);
  pPush(); part(x, y, z, hp, look, 0);
  phead(B, jaw, WHITE);
  const glow = Math.min(1, 0.82 + 0.18 * S(2.2, 0) + 0.25 * roar);
  phead(E, jaw, [glow, glow, glow, 1]);
  pPop();
  y = 10; z = 60; x = 0; let f10 = 0;
  for (let k = 0; k < 12; k++) {
    const kk = k / 11; f10 += Math.sin(k * 0.45 + phi) * 0.05;
    const ay = PI + 0.17 * S(1.45, -k * 0.42) * (0.25 + kk), ax = f10 + 0.02 + 0.018 * k;
    pPush(); part(x, y, z, ax, ay, 0);
    tbox(B, -5, -5, -5, 10, 10, 10, 192, 104, false, WHITE); tbox(B, -1, -9, -3, 2, 4, 6, 48, 0, false, WHITE);
    pPop();
    y += Math.sin(ax) * 10; z -= Math.cos(ay) * Math.cos(ax) * 10; x -= Math.sin(ay) * Math.cos(ax) * 10;
  }
}

/* ------------------------------------------------------------ matrices */
function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
function lookAt(e, c) {
  let fx = c[0] - e[0], fy = c[1] - e[1], fz = c[2] - e[2]; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  let sx = fy * 0 - fz * 1, sy = fz * 0 - fx * 0, sz = fx * 1 - fy * 0; const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
  const ux = sy * fz - sz * fy, uy = sz * fx - sx * fz, uz = sx * fy - sy * fx;
  return [sx, ux, -fx, 0, sy, uy, -fy, 0, sz, uz, -fz, 0, -(sx * e[0] + sy * e[1] + sz * e[2]), -(ux * e[0] + uy * e[1] + uz * e[2]), fx * e[0] + fy * e[1] + fz * e[2], 1];
}
function project(V, Pm, x, y, z, w, h) {
  const vx = V[0] * x + V[4] * y + V[8] * z + V[12], vy = V[1] * x + V[5] * y + V[9] * z + V[13], vz = V[2] * x + V[6] * y + V[10] * z + V[14];
  const cx = Pm[0] * vx, cy = Pm[5] * vy, cw = -vz;
  return [(cx / cw * 0.5 + 0.5) * w, (0.5 - cy / cw * 0.5) * h];
}

/* ------------------------------------------------------------ framing of every kind (camera target, distance, start angles) */
const FRAME = {
  cape: { ty: 0, dist: 2.85, yaw: 34, pitch: 8, fov: 26, sway: 0 },
  wing: { ty: 1.02, dist: 6.9, yaw: 22, pitch: 10, fov: 26, sway: 32, floor: true },
  pet: { ty: 0, dist: 1.1, yaw: 205, pitch: 16, fov: 26, sway: 24, fit: true }
};

/* ------------------------------------------------------------ views */
const views = new Set();
let skinTex = null, dragonTex = null, eyesTex = null, bodyB = null;
let io = null;
function observer() {
  if (io || !('IntersectionObserver' in window)) return io;
  io = new IntersectionObserver(es => es.forEach(e => { const v = e.target.__nv; if (v) v.visible = e.isIntersecting; }), { rootMargin: '120px' });
  return io;
}

NV.view = function (el, spec, opts) {
  opts = opts || {};
  if (!NV.supported || !initGL()) return null;
  const F = FRAME[spec.kind];
  const v = {
    el, spec, opts, F, visible: true, yaw: opts.yaw != null ? opts.yaw : F.yaw, pitch: F.pitch, zoom: 1, vy: 0, lastTouch: 0, dragging: false,
    base: opts.yaw != null ? opts.yaw : F.yaw, sw: Math.random() * 6, center: null,
    cv: document.createElement('canvas'), Bt: new Batch(16), Be: new Batch(8), B: new Batch(800), E: new Batch(64)
  };
  v.cv.className = 'nv-canvas'; v.ctx = v.cv.getContext('2d');
  el.appendChild(v.cv); el.__nv = v;
  const ob = observer(); if (ob) ob.observe(el);
  // what the view needs
  if (!skinTex) skinTex = steveTex();
  if (spec.kind === 'wing' || spec.kind === 'pet') { if (!dragonTex) dragonTex = tex(BASE + 'dragon.png', 2, false); if (!eyesTex) eyesTex = tex(BASE + 'dragon_eyes.png', 2, true); }
  if (spec.kind === 'wing' && PIX[spec.id]) v.pix = loadPix(spec.id);
  if (spec.kind === 'cape') {
    if (spec.id) { v.vid = capeVideo(spec.id); }
    else if (spec.img) {
      v.custom = { t: null, layout: false, edge: [0.3, 0.25, 0.45] };
      loadImg(spec.img).then(i => {
        const w = i.naturalWidth, h = i.naturalHeight;
        if (w === h * 2) { v.custom.layout = true; v.custom.t = makeTex(i, Math.max(1, Math.round(1024 / w)), false); v.capeBuilt = false; return; }
        // any picture: fitted onto the 200 x 320 cape face, the rest filled with the picture's own edge colour (Capes.fitFace)
        const c = document.createElement('canvas'); c.width = 200; c.height = 320; const x = c.getContext('2d');
        const t2 = document.createElement('canvas'); t2.width = w; t2.height = h; const tx = t2.getContext('2d'); tx.drawImage(i, 0, 0);
        const d = tx.getImageData(0, 0, w, h).data; let r = 0, g = 0, b = 0, n = 0;
        for (let k = 0; k < w; k++) for (const yy of [0, h - 1]) { const o = (yy * w + k) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; n++; }
        for (let k = 0; k < h; k++) for (const xx of [0, w - 1]) { const o = (k * w + xx) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; n++; }
        x.fillStyle = `rgb(${r / n | 0},${g / n | 0},${b / n | 0})`; x.fillRect(0, 0, 200, 320);
        const s = Math.min(200 / w, 320 / h); x.imageSmoothingEnabled = s < 1; x.drawImage(i, (200 - w * s) / 2, (320 - h * s) / 2, w * s, h * s);
        v.custom.edge = mixEdge(((r / n | 0) << 16) | ((g / n | 0) << 8) | (b / n | 0));
        v.custom.t = makeTex(c, 2, false); v.capeBuilt = false;
      }).catch(() => {});
    }
  }
  if (spec.kind === 'wing' && !bodyB) { bodyB = new Batch(80); buildBody(bodyB); }
  // input: drag to turn (with inertia), wheel to zoom in big views
  const down = e => { v.dragging = true; v.moved = 0; v.px = e.clientX; v.py = e.clientY; v.vy = 0; v.lastTouch = performance.now(); v.cv.setPointerCapture && v.cv.setPointerCapture(e.pointerId); el.classList.add('nv-grab'); };
  const move = e => {
    if (!v.dragging) return;
    const dx = e.clientX - v.px, dy = e.clientY - v.py; v.px = e.clientX; v.py = e.clientY; v.moved += Math.abs(dx) + Math.abs(dy);
    v.yaw -= dx * 0.55; v.pitch = Math.max(-35, Math.min(60, v.pitch + dy * 0.35)); v.vy = -dx * 0.55 * 60 * 0.35 + v.vy * 0.65; v.lastTouch = performance.now();
    if (Math.abs(dx) > 2) e.preventDefault();
  };
  const up = () => { if (!v.dragging) return; v.dragging = false; el.classList.remove('nv-grab'); v.lastTouch = performance.now(); v.base = v.yaw; v.sw = 0; };
  v.cv.addEventListener('pointerdown', down); window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  if (opts.zoom) v.cv.addEventListener('wheel', e => { e.preventDefault(); v.zoom = Math.max(0.6, Math.min(1.8, v.zoom * (e.deltaY > 0 ? 1.08 : 0.93))); }, { passive: false });
  v.cv.style.touchAction = 'pan-y';
  views.add(v);
  start();
  return {
    destroy() { views.delete(v); if (io) io.unobserve(el); v.cv.remove(); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); },
    reset() { v.yaw = v.base = F.yaw; v.pitch = F.pitch; v.zoom = 1; v.vy = 0; v.sw = 0; },
    view: v
  };
};
NV.views = views;

/** The 3D picture cannot be drawn here (blocked texture, lost GPU...): show the still picture instead of a spinner forever. */
function fallback(v) {
  views.delete(v); if (io) io.unobserve(v.el);
  v.cv.remove(); v.el.classList.add('nv-static'); v.el.classList.remove('nv-ready');
  if (v.opts.still && !v.el.querySelector('img.still')) { const i = new Image(); i.className = 'still'; i.alt = ''; i.src = v.opts.still; v.el.appendChild(i); }
}

/* ------------------------------------------------------------ render loop */
let running = false, last = 0;
const t0 = performance.now();
function start() { if (!running) { running = true; requestAnimationFrame(frame); } }
function frame(now) {
  // drop views whose element left the page
  for (const v of views) if (!document.body.contains(v.el)) { views.delete(v); if (io) io.unobserve(v.el); }
  if (!views.size) { running = false; return; }
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
  const t = (now - t0) / 1000;
  let maxW = 0, maxH = 0;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const list = [];
  for (const v of views) {
    if (!v.visible) continue;
    const r = v.el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < -50 || r.top > innerHeight + 50) continue;
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (v.cv.width !== w || v.cv.height !== h) { v.cv.width = w; v.cv.height = h; }
    maxW = Math.max(maxW, w); maxH = Math.max(maxH, h); list.push(v);
  }
  if (!list.length) return;
  if (glc.width < maxW || glc.height < maxH) { glc.width = Math.max(glc.width, maxW); glc.height = Math.max(glc.height, maxH); }
  for (const v of list) {
    // camera: auto turn when idle, inertia after a drag
    if (!v.dragging) {
      if (Math.abs(v.vy) > 0.5) { v.yaw += v.vy * dt; v.vy *= Math.exp(-3.2 * dt); v.base = v.yaw; v.sw = 0; }
      else if (v.F.sway && now - v.lastTouch > 2500) {     // idle: a slow sway around the best angle (drag for the full 360)
        v.sw += dt * 0.55;
        const want = v.base + v.F.sway * Math.sin(v.sw);
        v.yaw += (want - v.yaw) * (1 - Math.exp(-3 * dt));
      }
    }
    try { draw(v, v.opts.t != null ? v.opts.t : t); } catch (e) { console.warn('NexView draw', e); fallback(v); }
    if (!v.el.classList.contains('nv-ready') && views.has(v)) {
      v.wait = (v.wait || 0) + dt;
      const bad = [skinTex, dragonTex, eyesTex, v.pix && v.pix.tex, v.vid && v.vid.poster].some(x => x && x.err);
      if (bad || v.wait > 25) fallback(v);                    // a missing texture, or nothing after 25 s
    }
  }
}

function setAttribs(B) {
  B.upload(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
  const st = FPV * 4;
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, st, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, st, 12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, st, 20);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, st, 32);
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, st, 48);
}
function drawBatch(B, texture, o) {
  if (!B || !B.n) return;
  setAttribs(B);
  gl.uniform1f(loc.uTexOn, texture ? 1 : 0); gl.uniform1f(loc.uAdd, o && o.add ? 1 : 0); gl.uniform1f(loc.uLit, o && o.lit != null ? o.lit : 1);
  gl.uniform1f(loc.uFace, o && o.face ? 1 : 0); gl.uniform1f(loc.uPix, o && o.pix ? 1 : 0);
  if (texture) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture); }
  gl.drawElements(gl.TRIANGLES, B.n * 6, gl.UNSIGNED_SHORT, 0);
}

function draw(v, t) {
  const w = v.cv.width, h = v.cv.height, F = v.F, spec = v.spec;
  gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.BLEND); gl.depthMask(true);
  const yr = v.yaw * PI / 180, pr = v.pitch * PI / 180, D = F.dist / v.zoom * (v.opts.big ? 0.92 : 1) * (v.opts.dist || 1);
  const c0 = v.center || [0, F.ty, 0];
  const tgt = [c0[0], c0[1], c0[2]], eye = [tgt[0] + D * Math.sin(yr) * Math.cos(pr), tgt[1] + D * Math.sin(pr), tgt[2] + D * Math.cos(yr) * Math.cos(pr)];
  const V = lookAt(eye, tgt), Pm = persp(F.fov * PI / 180, w / h, 0.05, 50);
  gl.uniformMatrix4fv(loc.uView, false, V); gl.uniformMatrix4fv(loc.uProj, false, Pm);
  let ready = true;
  if (spec.kind === 'cape') {
    let tx = null, layout = false, edge = [0.3, 0.25, 0.45];
    if (v.vid) { tx = videoTex(v.vid); edge = v.vid.edge; }
    else if (v.custom) { tx = v.custom.t; layout = v.custom.layout; edge = v.custom.edge; }
    if (!v.capeBuilt || v.capeEdge !== edge) { buildCape(v.Bt, v.Be, layout, edge); v.capeBuilt = true; v.capeEdge = edge; v.capeLayout = layout; }
    if (tx) { drawBatch(v.Bt, tx, { face: !v.capeLayout }); drawBatch(v.Be, null); } else ready = false;
  } else if (spec.kind === 'wing') {
    if (skinTex.t) drawBatch(bodyB, skinTex.t); else ready = false;
    if (spec.id === 'wing_dragon') {
      if (dragonTex.t) { if (v.lastT !== t) { dragonWings(v.B, t); v.lastT = t; } drawBatch(v.B, dragonTex.t); } else ready = false;
    } else if (v.pix) {
      const P = PIX[spec.id];
      if (v.pix.B && v.pix.tex.t) {
        const phase = t * 2 * PI * 0.85 * P.rate, amp = 0.9, A = P.A * amp, liftBase = 0.08, B = 0.20 * amp, bob = 0.012 * Math.sin(t * 1.7);
        gl.uniform4f(loc.uP0, phase, A, P.psi, P.lag); gl.uniform4f(loc.uP1, 0, liftBase, B, bob); gl.uniform4f(loc.uP2, P.S * P.size, P.AY, P.AZ, 0);
        drawBatch(v.pix.B, v.pix.tex.t, { pix: true });
      } else ready = false;
    }
  } else if (spec.kind === 'pet') {
    if (dragonTex.t) {
      if (v.lastT !== t) { buildPet(v.B, v.E, t); v.lastT = t; }
      if (!v.center) {                                  // once: the middle of the dragon's bounding box
        const d = v.B.d; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
        for (let i = 0; i < v.B.n * 4; i++) { const o = i * FPV; x0 = Math.min(x0, d[o]); x1 = Math.max(x1, d[o]); y0 = Math.min(y0, d[o + 1]); y1 = Math.max(y1, d[o + 1]); z0 = Math.min(z0, d[o + 2]); z1 = Math.max(z1, d[o + 2]); }
        v.center = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      }
      drawBatch(v.B, dragonTex.t);
      if (eyesTex.t) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); drawBatch(v.E, eyesTex.t, { add: true, lit: 0 }); gl.depthMask(true); gl.disable(gl.BLEND); }
    } else ready = false;
  }
  // copy into the view's own canvas, over a soft floor shadow
  const c = v.ctx;
  c.clearRect(0, 0, w, h);
  if (F.floor) {
    const [fx, fy] = project(V, Pm, 0, 0, 0, w, h);
    const rx = w * 0.20, ry = rx * 0.26;
    const g = c.createRadialGradient(fx, fy, 0, fx, fy, rx);
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.55, 'rgba(10,4,30,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(fx, fy); c.scale(1, ry / rx); c.translate(-fx, -fy); c.fillStyle = g; c.beginPath(); c.arc(fx, fy, rx, 0, PI * 2); c.fill();
    c.strokeStyle = 'rgba(168,110,255,.45)'; c.lineWidth = Math.max(1, w / 260) * (rx / ry); c.beginPath(); c.arc(fx, fy, rx * 0.86, 0, PI * 2); c.stroke(); c.restore();
  }
  if (ready) c.drawImage(glc, 0, glc.height - h, w, h, 0, 0, w, h);
  v.el.classList.toggle('nv-ready', ready);
}
})();
