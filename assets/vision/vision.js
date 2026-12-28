/* The vision: Prophecy's loading screen and Home picture, in 3D (three.js).

   It is Daniel 2, told in light. A great statue gathers out of mist: head of gold, chest of silver, belly and
   thighs of bronze, legs of iron, feet of iron and clay. A stone "cut without hands" strikes the feet, and the
   kingdoms blow away like chaff. The same dust settles as the mountain that filled the whole earth. Behind it is
   the rainbow around the throne (Ezekiel 1:28, Revelation 4:3), below it the sea of glass (Revelation 4:6).

   Everything is a pure function of the time t, so any moment can be frozen, skipped to or drawn as a still.

     createVision({ still, night }) → { canvas, play(el, onWhole), rest(el), finish(), night(on), at(t), t(), turnBy(a), letGo(), onframe, dispose() } */
import * as THREE from './three.module.min.js?v=2f3e4881';

const V3 = THREE.Vector3, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const T_STRIKE = 3.35, T_NAME = 5.7, T_WHOLE = 7.4;
let S = 20210504; const rnd = () => { S = (S * 48271) % 2147483647; return S / 2147483647; };

/* ── noise ── */
const hash = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const n2 = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10); return mix(mix(hash(X, Y), hash(X + 1, Y), u), mix(hash(X, Y + 1), hash(X + 1, Y + 1), u), v) * 2 - 1; };

/* ── the statue: a signed distance field in the manner of a Mesopotamian king, hands clasped, fluted kilt ── */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const ell = (x, y, z, cx, cy, cz, a, b, c) => { const X = (x - cx) / a, Y = (y - cy) / b, Z = (z - cz) / c, k0 = Math.hypot(X, Y, Z), k1 = Math.hypot(X / a, Y / b, Z / c); return k0 * (k0 - 1) / (k1 || 1e-6); };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r1, r2) => { const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az, h = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(px - dx * h, py - dy * h, pz - dz * h) - mix(r1, r2, h); };
function king(x, y, z) {
  const X = Math.abs(x); let d = 9;
  if (y > 1.42) {                                                               // head: brow, nose, long squared beard, hair to the shoulders, tall crown
    d = ell(X, y, z, 0, 1.79, 0.008, 0.079, 0.108, 0.094); d = smin(d, cap(X, y, z, 0, 1.822, 0.086, 0.05, 1.818, 0.066, 0.013, 0.011), 0.02); d = smin(d, cap(X, y, z, 0, 1.812, 0.096, 0, 1.776, 0.114, 0.009, 0.013), 0.014);
    d = -smin(-d, ell(X, y, z, 0.033, 1.799, 0.099, 0.019, 0.011, 0.02), 0.012);
    const w = 0.0035 * Math.sin(y * 150) * smooth(1.76, 1.7, y); d = smin(d, Math.max(ell(X, y, z, 0, 1.665, 0.072, 0.062, 0.125, 0.046) + w, 1.565 - y), 0.03);
    d = smin(d, ell(X, y, z, 0.066, 1.7, -0.03, 0.048, 0.125, 0.062) + 0.003 * Math.sin(y * 130), 0.03); d = smin(d, cap(X, y, z, 0, 1.55, -0.02, 0, 1.74, -0.01, 0.068, 0.058), 0.05);
    const q = clamp((y - 1.852) / 0.15), r = mix(0.091, 0.066, q) + 0.0035 * Math.cos(Math.atan2(z, x) * 16) * smooth(0.12, 0.2, q); let c = Math.max(Math.hypot(x, z) - r, Math.abs(y - 1.927) - 0.075) * 0.9; c = smin(c, ell(X, y, z, 0, 2.0, 0, 0.026, 0.05, 0.026), 0.035); c = smin(c, Math.max(Math.hypot(x, z) - 0.098, Math.abs(y - 1.866) - 0.011) * 0.9, 0.008); d = smin(d, c, 0.012);
  }
  let c = ell(X, y, z, 0.078, 1.405, 0.022, 0.135, 0.125, 0.108); c = smin(c, cap(X, y, z, 0, 1.565, -0.02, 0.2, 1.488, -0.012, 0.055, 0.076), 0.09); c = smin(c, ell(X, y, z, 0, 1.23, 0.002, 0.142, 0.2, 0.098), 0.1);
  c = smin(c, cap(X, y, z, 0.232, 1.475, -0.012, 0.268, 1.225, -0.006, 0.07, 0.05), 0.035); c = smin(c, cap(X, y, z, 0.268, 1.222, 0, 0.055, 1.262, 0.142, 0.05, 0.034), 0.022); c = smin(c, ell(x, y, z, 0.004, 1.266, 0.15, 0.062, 0.04, 0.034), 0.022);
  c = smin(c, Math.max(Math.abs(Math.hypot(X * 1.0, (y - 1.62) * 0.95) - 0.17) - 0.011, Math.abs(z - 0.1) - 0.045, y - 1.56) * 0.8, 0.02); d = smin(d, c, 0.03);
  // a long fringed robe-kilt, with a belt
  const q = clamp((1.12 - y) / 0.6), a = Math.atan2(z * 1.25, x), R = mix(0.146, 0.196, Math.pow(q, 0.9)) + 0.0055 * Math.cos(a * 30) * smooth(0.08, 0.24, q);
  let k = Math.max(Math.hypot(x, z * 1.25) - R, Math.abs(y - 0.83) - 0.285) * 0.84; k = smin(k, Math.max(Math.hypot(x, z * 1.25) - 0.164, Math.abs(y - 1.095) - 0.026) * 0.82, 0.01); k = smin(k, Math.max(Math.hypot(x, z * 1.25) - 0.204, Math.abs(y - 0.565) - 0.014) * 0.82, 0.008); d = smin(d, k, 0.016);
  let l = cap(X, y, z, 0.088, 0.6, 0, 0.09, 0.42, 0.006, 0.076, 0.066); l = smin(l, cap(X, y, z, 0.09, 0.4, -0.014, 0.092, 0.085, -0.014, 0.07, 0.042), 0.04); l = smin(l, ell(X, y, z, 0.09, 0.44, 0.04, 0.04, 0.046, 0.038), 0.03);
  l = smin(l, Math.max(ell(X, y, z, 0.098, 0.028, 0.045, 0.054, 0.052, 0.125), -y), 0.045); return smin(d, l, 0.012);
}
function castKing() {                                                            // naive surface nets, skipping the empty air
  const h = 0.0115, X0 = -0.36, Y0 = -0.03, Z0 = -0.2, nx = 64, ny = 184, nz = 38, C = 4, D = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)).fill(1), at = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k), on = new Uint8Array(nx * ny * nz), done = new Uint8Array(D.length);
  for (let K = 0; K < nz; K += C) for (let J = 0; J < ny; J += C) for (let I = 0; I < nx; I += C) {
    if (Math.abs(king(X0 + (I + 2) * h, Y0 + (J + 2) * h, Z0 + (K + 2) * h)) > h * 5.2) continue;
    for (let k = K; k <= Math.min(nz, K + C); k++) for (let j = J; j <= Math.min(ny, J + C); j++) for (let i = I; i <= Math.min(nx, I + C); i++) { const n = at(i, j, k); if (!done[n]) { done[n] = 1; D[n] = king(X0 + i * h, Y0 + j * h, Z0 + k * h); } if (i < Math.min(nx, I + C) && j < Math.min(ny, J + C) && k < Math.min(nz, K + C)) on[i + nx * (j + ny * k)] = 1; }
  }
  const P = [], N = [], F = [], id = new Int32Array(nx * ny * nz).fill(-1), cell = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (!on[cell(i, j, k)]) continue; let sx = 0, sy = 0, sz = 0, c = 0;
    for (const [a, b] of EDGES) { const A = [a & 1, (a >> 1) & 1, a >> 2], B = [b & 1, (b >> 1) & 1, b >> 2], u = D[at(i + A[0], j + A[1], k + A[2])], v = D[at(i + B[0], j + B[1], k + B[2])]; if (u < 0 === v < 0) continue; const t = u / (u - v); sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; c++; }
    if (!c) continue; const x = X0 + (i + sx / c) * h, y = Y0 + (j + sy / c) * h, z = Z0 + (k + sz / c) * h, e = 0.004, d = king(x, y, z), gx = king(x + e, y, z) - d, gy = king(x, y + e, z) - d, gz = king(x, y, z + e) - d, l = Math.hypot(gx, gy, gz) || 1;
    id[cell(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(gx / l, gy / l, gz / l);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) F.push(a, b, c, a, c, d); else F.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const o = D[at(i, j, k)] < 0; if (o !== D[at(i + 1, j, k)] < 0) quad(id[cell(i, j - 1, k - 1)], id[cell(i, j, k - 1)], id[cell(i, j, k)], id[cell(i, j - 1, k)], o);
    if (o !== D[at(i, j + 1, k)] < 0) quad(id[cell(i - 1, j, k - 1)], id[cell(i - 1, j, k)], id[cell(i, j, k)], id[cell(i, j, k - 1)], o); if (o !== D[at(i, j, k + 1)] < 0) quad(id[cell(i - 1, j - 1, k)], id[cell(i, j - 1, k)], id[cell(i, j, k)], id[cell(i - 1, j, k)], o);
  }
  return [new Float32Array(P), new Float32Array(N), new Uint32Array(F)];
}
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
const METAL = (y, r) => y > 1.585 ? 0 : y > 1.12 ? 1 : y > 0.55 ? 2 : y > 0.12 ? 3 : r < 0.45 ? 3 : 4;      // gold, silver, bronze, iron, clay

/* ── the mountain: one great peak with shoulders, ridged like real rock ── */
const RX = 4.8, RZ = 2.4;
function peak(x, z) {
  const X = x + 0.22 * n2(x * 0.9 + 7, z * 0.9) + 0.05 * n2(x * 3.1, z * 3.1 + 4), Z = z + 0.22 * n2(x * 0.9 + 1, z * 0.9 + 3) + 0.05 * n2(x * 3.1 + 8, z * 3.1);
  let h = 0, a = 0.5, f = 1.05, w = 1; for (let o = 0; o < 7; o++) { let r = 1 - Math.abs(n2(X * f + o * 17.3 + 2.4, Z * f + o * 9.1 + 5.2)); r *= r * w; w = clamp(r * 1.9); h += r * a; f *= 2.05; a *= 0.48; }
  const hump = (cx, cz, r, p) => Math.pow(1 / (1 + Math.pow(Math.hypot(X - cx, (Z - cz) * 1.15) / r, 2)), p);
  const e = 1.16 * hump(0.02, 0, 1.0, 2.1) + 0.30 * hump(-0.42, 0.12, 0.5, 1.6) + 0.26 * hump(0.5, 0.1, 0.5, 1.6) + 0.50 * hump(-0.98, -0.3, 0.5, 1.5) + 0.44 * hump(1.06, -0.22, 0.5, 1.5) + 0.34 * hump(-2.2, -0.8, 0.75, 1.5) + 0.36 * hump(2.3, -0.8, 0.8, 1.5);
  const edge = smooth(1, 0.66, Math.hypot(x / RX, z / RZ)); return Math.max(-0.06, (e * (0.70 + 0.52 * h) + (h - 0.5) * 0.12 * smooth(0.05, 0.4, e)) * edge * 1.12 - 0.17);
}
function mountain(nx, nz) {
  const g = new THREE.PlaneGeometry(RX * 2, RZ * 2, nx, nz); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i); x = Math.sign(x) * Math.pow(Math.abs(x) / RX, 1.6) * RX; p.setX(i, x); p.setY(i, peak(x, p.getZ(i))); }
  g.computeVertexNormals(); return g;
}

const COMMON = `
  uniform float uT, uNight, uPx, uFlip, uWind;
  float ss(float a, float b, float x) { x = clamp((x - a) / (b - a), 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
  vec3 mount(vec3 n, vec3 p) {                       // snow at dawn: gold where the sun lands, rose as it turns, blue in the folds
    float l = dot(n, normalize(vec3(-0.78, 0.42, 0.46))), lit = ss(0.10, 0.62, l), warm = ss(0.45, 0.95, l), steep = 1.0 - ss(0.38, 0.70, n.y);
    vec3 day = mix(vec3(0.44, 0.58, 0.72), vec3(0.93, 0.80, 0.80), lit); day = mix(day, vec3(1.0, 0.965, 0.90), warm); day = mix(day, day * vec3(0.80, 0.80, 0.86), steep * 0.75);
    vec3 ngt = mix(vec3(0.085, 0.17, 0.29), vec3(0.42, 0.47, 0.60), lit); ngt = mix(ngt, vec3(0.98, 0.86, 0.66), warm * 0.95); ngt = mix(ngt, ngt * 0.66, steep * 0.7);
    return mix(day, ngt, uNight); }
  vec3 env(vec3 r) {                                 // what polished metal would see here
    vec3 L = normalize(vec3(-0.6, 0.55, 0.6)); float y = r.y;
    vec3 d = mix(vec3(0.40, 0.52, 0.62), vec3(1.0, 0.84, 0.78), ss(-0.42, -0.02, y)); d = mix(d, vec3(0.86, 0.95, 1.0), ss(0.02, 0.42, y)); d *= mix(1.0, 0.72, ss(0.15, 0.75, r.x)); d += vec3(1.0, 0.94, 0.84) * (pow(max(dot(r, L), 0.0), 16.0) * 1.1 + pow(max(dot(r, normalize(vec3(0.9, 0.2, 0.3))), 0.0), 24.0) * 0.4);
    vec3 n = mix(vec3(0.05, 0.12, 0.20), vec3(0.62, 0.46, 0.40), ss(-0.35, 0.0, y)); n = mix(n, vec3(0.20, 0.34, 0.50), ss(0.02, 0.45, y)); n *= mix(1.0, 0.55, ss(0.1, 0.75, r.x)); n += vec3(1.0, 0.86, 0.64) * (pow(max(dot(r, L), 0.0), 12.0) * 1.25 + pow(max(dot(r, normalize(vec3(0.95, 0.15, 0.1))), 0.0), 10.0) * 0.5);
    return mix(d, n, uNight); }
  float hh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float nz3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hh(i), hh(i + vec3(1, 0, 0)), f.x), mix(hh(i + vec3(0, 1, 0)), hh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hh(i + vec3(0, 0, 1)), hh(i + vec3(1, 0, 1)), f.x), mix(hh(i + vec3(0, 1, 1)), hh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;

export function createVision({ still = false, night = false, small = Math.min(screen.width, screen.height) < 700 } = {}) {
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setClearColor(0, 0);
  const canvas = R.domElement, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60), world = new THREE.Group(); scene.add(world);
  const U = { uT: { value: 0 }, uNight: { value: night ? 1 : 0 }, uPx: { value: 1 }, uClock: { value: 0 } }, own = (o) => Object.assign({}, U, o);
  const add = (geo, vs, fs, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: own(o.u || {}), vertexShader: COMMON + vs, fragmentShader: COMMON + fs, transparent: true, depthWrite: !!o.depth, depthTest: o.test !== false, side: o.side || THREE.FrontSide }), x = new (o.points ? THREE.Points : THREE.Mesh)(geo, m); x.renderOrder = o.order || 0; x.frustumCulled = false; world.add(x); return x; };

  /* light behind everything: the bow around the throne, and a glow at its heart */
  const bow = add(new THREE.PlaneGeometry(5.2, 5.2), 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', `
    varying vec2 vQ; uniform float uClock;
    vec3 spec(float x) { return clamp(vec3(1.0 - abs(x - 0.92) * 2.6, 1.0 - abs(x - 0.56) * 2.5, 1.0 - abs(x - 0.16) * 2.6), 0.0, 1.0); }
    void main() {
      float r = length(vQ), on = ss(5.3, 7.0, uT), hit = exp(-pow((uT - 3.42) * 3.2, 2.0)) * step(3.2, uT);
      float R0 = 1.46 + 0.05 * (1.0 - on), w = 0.20, x = (r - R0) / w + 0.5, a = atan(vQ.x, vQ.y);
      float band = smoothstep(-0.1, 0.42, x) * smoothstep(1.12, 0.6, x); vec3 c = spec(clamp(x, 0.0, 1.0));
      float shim = 0.82 + 0.18 * sin(a * 3.0 + uClock * 0.35) * sin(a * 5.0 - uClock * 0.22);
      vec3 col = mix(mix(vec3(0.98, 0.93, 0.86), 0.50 + 0.55 * c, 0.72), 0.36 + 0.75 * c, uNight); float al = band * on * shim * mix(0.62, 0.50, uNight);
      float outer = exp(-pow((r - R0 - 0.34) * 9.0, 2.0)) * 0.13 * on; al += outer;
      float glow = exp(-r * r * 1.15) * mix(0.75, 0.40, uNight) * on + exp(-r * r * 5.0) * 0.35 * on; vec3 gc = mix(vec3(1.0, 0.968, 0.90), vec3(0.98, 0.84, 0.60), uNight);
      float A = al + glow * (1.0 - al); gl_FragColor = vec4((col * al + gc * glow * (1.0 - al)) / max(A, 1e-4), A); }`, { order: -5, test: false });
  bow.position.set(0, 1.18, -2.7);

  /* the mountain itself, and its reflection in the sea of glass */
  const mg = mountain(small ? 190 : 260, small ? 90 : 120);
  const mv = `varying vec3 vN, vP; uniform float uClock;
    void main() { vec3 p = position; float up = ss(4.75, 6.9, uT + (1.0 - clamp(p.y / 1.5, 0.0, 1.0)) * 0.5); p.y *= mix(0.55, 1.0, up); vN = normal; vP = p;
      if (uFlip < 0.0) { p.y = -p.y * 0.86; p.x += sin(p.y * 26.0 + uClock * 0.9) * 0.012 * (0.4 - p.y); }
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
  const mf = `varying vec3 vN, vP; uniform float uClock;
    void main() { vec3 n = normalize(vN); float up = ss(4.75, 6.9, uT + (1.0 - clamp(vP.y / 1.5, 0.0, 1.0)) * 0.5);
      vec3 c = mount(n, vP), mist = mix(vec3(0.905, 0.945, 0.955), vec3(0.065, 0.135, 0.225), uNight);
      float fog = max(1.0 - ss(0.0, 0.62, vP.y), ss(1.1, 3.6, abs(vP.x)) * 0.8); fog = max(fog * 0.82, ss(0.2, -2.0, vP.z) * 0.45); c = mix(c, mist, fog);
      float a = up * ss(-0.03, 0.16, vP.y) * ss(4.5, 2.6, abs(vP.x));
      if (uFlip < 0.0) a *= 0.42 * ss(0.95, 0.0, vP.y); gl_FragColor = vec4(c, a); }`;
  const mt = add(mg, mv, mf, { u: { uFlip: { value: 1 } }, depth: true, order: 1 }), mr = add(mg, mv, mf, { u: { uFlip: { value: -1 } }, side: THREE.BackSide, depth: true, order: 0 });

  /* dust: every grain of the statue has a place waiting for it on the mountain */
  const NK = small ? 24000 : 36000, NM = small ? 5000 : 9000, n = NK + NM, [GP, GN, GF] = castKing(), KP = new Float32Array(NK * 3), KN = new Float32Array(NK * 3);
  for (let i = 0; i < NK; i++) { const j = Math.floor(rnd() * GP.length / 3) * 3; for (let k = 0; k < 3; k++) { KP[i * 3 + k] = GP[j + k] + (rnd() - 0.5) * 0.009; KN[i * 3 + k] = GN[j + k]; } }
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.BufferAttribute(GP, 3)); kg.setAttribute('normal', new THREE.BufferAttribute(GN, 3)); kg.setIndex(new THREE.BufferAttribute(GF, 1));
  const statue = add(kg, 'varying vec3 vN, vP, vW; void main() { vN = normal; vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', `
    varying vec3 vN, vP, vW;
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vW), r = reflect(-v, n); float y = vP.y, f = 1.0 - clamp(dot(n, v), 0.0, 1.0), grain = nz3(vP * 38.0) * 0.65 + nz3(vP * 90.0) * 0.35;
      float m0 = ss(1.578, 1.592, y), m1 = ss(1.114, 1.126, y), m2 = ss(0.545, 0.553, y), foot = 1.0 - ss(0.07, 0.17, y + (nz3(vP * 16.0) - 0.5) * 0.12), clay = foot * ss(0.46, 0.54, nz3(vP * 21.0 + 4.0));
      float born = mix(mix(mix(1.15, 0.8, m2), 0.42, m1), 0.05, m0) + (2.05 - y) * 0.12, g = (uT - born - 0.35) / 0.95;
      float lv = 3.38 + y * 0.42 + length(vP.xz) * 0.2 + grain * 0.42, cut = min(g * 1.25 - grain, (lv - uT) * 5.0); if (cut < 0.0) discard;
      vec3 tint = mix(mix(mix(vec3(0.50, 0.56, 0.66), vec3(0.80, 0.55, 0.37), m2), vec3(0.90, 0.95, 1.02), m1), vec3(1.10, 0.80, 0.36), m0);
      vec3 e = env(normalize(r + (grain - 0.5) * 0.10)); float occ = 0.72 + 0.28 * ss(-0.6, 0.5, n.y + n.z * 0.6); vec3 c = tint * e * occ; c = mix(c, vec3(dot(c, vec3(0.33))), 0.06) + tint * mix(0.10, 0.03, uNight);
      vec3 cc = mix(vec3(0.80, 0.62, 0.53), vec3(0.42, 0.29, 0.24), uNight) * (0.72 + 0.4 * clamp(dot(n, normalize(vec3(-0.5, 0.6, 0.6))), 0.0, 1.0)); c = mix(c, cc, clay);
      c += mix(vec3(1.0), vec3(1.0, 0.84, 0.62), uNight) * pow(f, 3.2) * mix(0.42, 0.55, uNight);
      vec3 mist = mix(vec3(0.93, 0.955, 0.96), vec3(0.07, 0.145, 0.235), uNight); c = mix(c, mist, (1.0 - ss(-0.05, 0.42, y)) * 0.55);
      c += vec3(1.0, 0.93, 0.80) * (1.0 - ss(0.0, 0.16, cut)) * 0.8; gl_FragColor = vec4(c, 1.0);
    }`, { depth: true, order: 2 }); statue.material.side = THREE.DoubleSide;
  const A = new Float32Array(n * 3), AN = new Float32Array(n * 3), B = new Float32Array(n * 3), BN = new Float32Array(n * 3), M = new Float32Array(n * 4), C = new Float32Array(n * 3);
  const COL = ['#e0ab45', '#a9bccd', '#c07f55', '#6f8096', '#c99a80'].map((c) => new THREE.Color(c)), e = 0.012;
  A.set(KP); AN.set(KN);
  for (let i = 0; i < n; i++) {
    let x, z, y; do { const r = Math.pow(rnd(), 0.62), a = rnd() * 6.2832; x = Math.cos(a) * r * 2.9; z = Math.sin(a) * r * 1.7 + 0.1; y = peak(x, z); } while (y < 0.03 || rnd() > 0.35 + y);
    const dx = (peak(x + e, z) - y) / e, dz = (peak(x, z + e) - y) / e, l = Math.hypot(dx, 1, dz); B.set([x, y + 0.004, z], i * 3); BN.set([-dx / l, 1 / l, -dz / l], i * 3);
    const king = i < NK, m = king ? METAL(KP[i * 3 + 1], rnd()) : 0; if (!king) { A.set([x, y, z], i * 3); AN.set([0, 1, 0], i * 3); }
    M.set([rnd(), king ? [0.05, 0.42, 0.8, 1.15, 1.15][m] + (2.05 - KP[i * 3 + 1]) * 0.12 : 9, king ? 1 : 0, rnd()], i * 4); const c = COL[m]; C.set([c.r, c.g, c.b], i * 3);
  }
  const pg = new THREE.BufferGeometry(); [['position', A, 3], ['aAN', AN, 3], ['aB', B, 3], ['aBN', BN, 3], ['aM', M, 4], ['aC', C, 3]].forEach(([k, d, s]) => pg.setAttribute(k, new THREE.BufferAttribute(d, s)));
  const pv = `attribute vec3 aAN, aB, aBN, aC; attribute vec4 aM; varying vec4 vC; uniform float uClock;
    void main() {
      float s = aM.x, q = aM.w, king = aM.z, t = uT;
      vec3 far = vec3((s - 0.5) * 1.5, (q - 0.35) * 0.8, (fract(s * 7.31) - 0.5) * 1.6);
      float g = ss(aM.y - 0.1, aM.y + 0.85 + s * 0.35, t);                                     // out of the mist
      vec3 p = position + far * pow(1.0 - g, 2.2) + vec3(0.0, 0.0, 0.012) * sin(uClock * 1.3 + s * 40.0) * g * (1.0 - ss(3.2, 3.5, t));
      float lv = 3.38 + position.y * 0.42 + s * 0.42 + length(position.xz) * 0.2, k = clamp((t - lv) / (2.0 + q * 0.9), 0.0, 1.0), kk = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
      vec3 sw = vec3(sin(position.y * 5.0 + s * 9.0 + k * 5.0) * 0.75 + 0.55, 0.42 + 0.75 * q + 0.35 * sin(s * 30.0), cos(position.x * 7.0 + q * 11.0 + k * 4.0) * 0.8 + 0.35);
      float fall = ss(0.0, 0.32, k) * (1.0 - ss(0.2, 0.5, k)) * position.y * 0.22;
      vec3 pk = mix(p, aB, kk) + sw * sin(3.14159 * pow(k, 0.72)) * (0.40 + 0.55 * q) * vec3(1.15, 0.8, 0.9); pk.y = max(pk.y - fall, 0.0);
      float born = ss(5.3, 6.9, t - (1.0 - aB.y) * 0.35 + s * 0.5);
      vec3 w = king > 0.5 ? pk : aB + vec3(0.0, -0.10 * (1.0 - born), 0.0); vec3 nn = normalize(mix(aAN, aBN, king > 0.5 ? kk : 1.0));
      vec4 mvp = modelViewMatrix * vec4(w, 1.0); vec3 vn = normalize(normalMatrix * nn), vd = normalize(-mvp.xyz); float face = dot(vn, vd);
      float lam = clamp(dot(nn, normalize(vec3(-0.55, 0.6, 0.62))), 0.0, 1.0), rim = pow(1.0 - clamp(face, 0.0, 1.0), 2.5);
      vec3 metal = aC * mix(0.62 + 0.75 * lam, 0.42 + 1.15 * lam, uNight) + vec3(1.0, 0.95, 0.85) * (pow(lam, 9.0) * 0.55 + rim * mix(0.22, 0.42, uNight));
      vec3 rock = mount(nn, aB) * mix(1.03, 1.12, uNight) + 0.05; float fogd = 1.0 - ss(0.02, 0.6, aB.y);
      vec3 col = mix(metal, rock, king > 0.5 ? ss(0.35, 0.95, k) : 1.0);
      float vis = mix(ss(-0.12, 0.28, face), 1.0, ss(0.02, 0.2, k) * (1.0 - ss(0.75, 1.0, k)));
      float aK = ss(0.0, 0.25, g) * max(1.0 - ss(0.86, 1.0, g), ss(0.0, 0.03, k)) * mix(0.85, 0.80, uNight), aS = ss(-0.05, 0.3, face) * mix(0.75, 0.12, fogd) * ss(2.9, 1.7, abs(aB.x)) * 0.85;
      float al = king > 0.5 ? mix(aK, aS, ss(0.72, 1.0, k)) * mix(1.0, 0.35 + 0.65 * s, sin(3.14159 * k)) : aS * born;
      al *= king > 0.5 ? 1.0 - 0.75 * ss(0.9, 1.0, k) : 0.30 + 0.70 * pow(0.5 + 0.5 * sin(uClock * 1.7 + s * 80.0), 6.0);
      vC = vec4(col, al); gl_Position = projectionMatrix * mvp;
      gl_PointSize = max(1.5, uPx * mix(0.0105, 0.0085, king > 0.5 ? kk : 1.0) * (0.6 + 0.9 * q * q) / -mvp.z);
      if (al < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`;
  add(pg, pv, 'varying vec4 vC; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC.rgb, vC.a * smoothstep(0.5, 0.22, d)); }', { points: true, order: 3 });

  /* the statue's feet on the sea: a soft pool of reflected colour, gone when he falls */
  add(new THREE.PlaneGeometry(2.4, 1.5), 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', `
    varying vec2 vQ; uniform float uClock; void main() { float y = -(vQ.y - 0.75) / 1.5, x = vQ.x + sin(y * 60.0 + uClock) * 0.012 * (0.4 + y); float on = ss(1.0, 2.2, uT) * (1.0 - ss(3.5, 4.4, uT));
      float w = 0.16 + y * 0.10; float a = exp(-x * x / (w * w)) * exp(-y * 3.4) * 0.42 * on; vec3 c = mix(vec3(0.36, 0.44, 0.54), vec3(0.70, 0.55, 0.38), ss(0.2, 0.7, y)); gl_FragColor = vec4(c, a); }`, { order: 2, test: false }).position.set(0, -0.75, 0.05);

  /* the stone cut without hands */
  const sg = new THREE.IcosahedronGeometry(0.105, 1).toNonIndexed(), sp = sg.attributes.position; { const jit = {}; for (let i = 0; i < sp.count; i++) { const key = [sp.getX(i), sp.getY(i), sp.getZ(i)].map((v) => v.toFixed(3)).join(); const j = jit[key] || (jit[key] = 0.82 + rnd() * 0.36); sp.setXYZ(i, sp.getX(i) * j, sp.getY(i) * j, sp.getZ(i) * j); } sg.computeVertexNormals(); }
  const stone = add(sg, 'varying vec3 vN; void main() { vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', `
    varying vec3 vN; void main() { float l = dot(normalize(vN), normalize(vec3(-0.5, 0.7, 0.5))) * 0.5 + 0.5; vec3 c = mix(vec3(0.70, 0.70, 0.80), vec3(1.0, 0.985, 0.94), l * l); float on = ss(2.15, 2.55, uT) * (1.0 - ss(3.6, 4.4, uT)); gl_FragColor = vec4(c, on); }`, { order: 6, depth: true });
  const halo = add(new THREE.PlaneGeometry(2, 2), 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', `
    varying vec2 vQ; void main() { float r = length(vQ), on = ss(2.1, 2.7, uT) * (1.0 - ss(3.4, 4.6, uT)), hit = step(3.33, uT) * exp(-(uT - 3.33) * 2.6);
      float a = exp(-r * r * 26.0) * 0.8 * on + exp(-r * r * mix(9.0, 1.5, 1.0 - hit)) * hit * 0.95; a *= smoothstep(1.0, 0.7, r); gl_FragColor = vec4(mix(vec3(1.0, 0.975, 0.92), vec3(1.0, 0.92, 0.76), uNight), a); }`, { order: 5, test: false });

  /* the sea: a few bright lines lying on the water, and slow mist above it */
  add(new THREE.PlaneGeometry(9, 2.6), 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', `
    varying vec2 vQ; uniform float uClock; float h(float n) { return fract(sin(n) * 43758.5453); }
    void main() { float y = 1.3 - vQ.y, row = y * (34.0 - y * 9.0), i = floor(row), f = fract(row); float x = vQ.x * (1.4 + h(i) * 1.6) + h(i + 9.0) * 40.0 + uClock * (h(i + 3.0) - 0.5) * 0.12;
      float s = smoothstep(0.55, 1.0, sin(x) * 0.6 + sin(x * 2.3 + i) * 0.4), l = smoothstep(0.5, 0.42, abs(f - 0.5) * (2.0 + h(i) * 3.0)); float a = s * l * exp(-y * 1.7) * smoothstep(4.2, 1.0, abs(vQ.x)) * 0.5 * ss(0.4, 2.0, uT);
      gl_FragColor = vec4(mix(vec3(1.0), vec3(0.98, 0.90, 0.74), uNight), a * mix(0.85, 0.30, uNight)); }`, { order: 2, test: false }).position.set(0, -1.3, 0.3);
  const mists = []; [[-0.9, 0.05, 0.9, 3.4, 0.55, 0.9], [1.1, 0.12, 0.6, 3.0, 0.5, 0.75], [0.1, -0.02, 1.25, 4.4, 0.42, 1.0], [-1.7, 0.34, -0.9, 2.8, 0.5, 0.6], [1.9, 0.3, -1.0, 2.8, 0.5, 0.6]].forEach(([x, y, z, w, h, a], i) => {
    const m = add(new THREE.PlaneGeometry(w, h), 'varying vec2 vQ; void main() { vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', `
      varying vec2 vQ; uniform float uA, uClock; float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float v(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() { float n = v(vQ * vec2(2.4, 1.4) + vec2(uClock * 0.05, uA * 9.0)) * 0.6 + v(vQ * vec2(5.5, 3.0) - vec2(uClock * 0.07, 0.0)) * 0.4; float d = 1.0 - smoothstep(0.0, 1.0, length(vQ)); d *= d * 1.5; float a = d * smoothstep(0.18, 0.85, n + d * 0.35) * uA * mix(0.72, 0.30, uNight) * ss(-0.5, 1.4, uT);
        gl_FragColor = vec4(mix(vec3(0.965, 0.985, 0.985), vec3(0.30, 0.44, 0.58), uNight), a); }`, { u: { uA: { value: a } }, order: i < 3 ? 7 : -1, test: i >= 3 }); m.position.set(x, y, z); m.userData = { x, s: 0.1 + i * 0.03 }; mists.push(m);
  });

  /* ── camera and time ── */
  let el = null, t = 0, t0 = 0, mode = 'idle', whole = null, raf = 0, W = 0, H = 0, spin = 0, spinTo = 0, last = 0, ro = null, seen = true, io = null; const api = { canvas, onframe: null };
  const eye = new V3(), aim = new V3();
  function place() {
    const asp = W / Math.max(1, H), k = smooth(3.5, 6.6, t), tan = Math.tan(cam.fov * Math.PI / 360);
    const hA = Math.max(2.95, 1.35 / asp), hB = Math.max(3.05, Math.min(5.4, 2.75 / asp)), h = mix(hA, hB, k), dist = h / 2 / tan;      // how much of the world stands in the frame: the king, then the mountain
    const yA = 0.98 - (hA - 2.95) * 0.1, yB = mix(0.82, 0.62, clamp((hB - 3) / 2.2)), y = mix(yA, yB, k); eye.set(Math.sin(spin) * dist, y + mix(0.12, 0.34, k), Math.cos(spin) * dist); aim.set(0, y, 0); cam.aspect = asp; cam.position.copy(eye); cam.lookAt(aim); cam.updateProjectionMatrix();
    U.uPx.value = H * R.getPixelRatio() / (2 * tan); bow.quaternion.copy(cam.quaternion); halo.quaternion.copy(cam.quaternion); mists.forEach((m) => { m.quaternion.copy(cam.quaternion); m.position.x = m.userData.x + Math.sin(U.uClock.value * m.userData.s) * 0.16; });
  }
  function draw() {
    U.uT.value = t; const s = smooth(2.2, T_STRIKE, t), q = clamp((t - 2.2) / (T_STRIKE - 2.2)), fall = q * q * (1.6 - 0.6 * q); stone.position.set(mix(1.25, 0.12, fall), mix(1.75, 0.07, fall * fall * 0.6 + fall * 0.4), mix(0.9, 0.24, fall)); stone.rotation.set(t * 2.1, t * 1.6, 0); stone.visible = t > 2.1 && t < 4.5; halo.position.copy(stone.position); halo.visible = t > 2 && t < 5; stone.scale.setScalar(0.7 + 0.5 * s);
    statue.visible = t < 4.9; mt.visible = mr.visible = t > 4; bow.visible = t > 3; spin += (spinTo - spin) * 0.08; place(); R.render(scene, cam); if (api.onframe) api.onframe(t);
  }
  function size() { if (!el) return; const w = el.clientWidth, h = el.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; R.setSize(w, h, false); if (mode !== 'play') draw(); }
  function frame(now) {
    raf = requestAnimationFrame(frame); if (!seen || document.hidden) return; const dt = Math.min(0.05, (now - last) / 1000); if (mode === 'rest' && now - last < 30) return; last = now; U.uClock.value += dt;
    if (mode === 'play') { t = Math.max(t, Math.min(T_WHOLE, (now - t0) / 1000)); if (t >= T_WHOLE) { mode = 'rest'; const f = whole; whole = null; if (f) f(); } }
    draw();
  }
  function into(e) { el = e; if (canvas.parentNode !== e) e.prepend(canvas); W = H = 0; size(); if (ro) ro.disconnect(); ro = new ResizeObserver(size); ro.observe(e); if (io) io.disconnect(); io = new IntersectionObserver((x) => { seen = x[x.length - 1].isIntersecting; }); io.observe(e); seen = true; }
  const run = () => { cancelAnimationFrame(raf); last = performance.now(); if (still) draw(); else raf = requestAnimationFrame(frame); };
  Object.assign(api, {
    play(e, f) { spin = spinTo = 0; whole = f; t = still ? T_WHOLE : 0; mode = still ? 'rest' : 'play'; into(e); t0 = performance.now(); run(); if (still && f) { whole = null; setTimeout(f, 0); } },
    rest(e) { t = T_WHOLE; mode = 'rest'; whole = null; into(e); draw(); run(); }, finish() { t = T_WHOLE; mode = 'rest'; draw(); }, at(x) { mode = 'held'; t = x; U.uClock.value = 3; draw(); }, t: () => t,
    night(on) { U.uNight.value = on ? 1 : 0; if (el) draw(); }, turnBy(a) { spinTo = clamp(spinTo + a, -0.5, 0.5); if (still) { spin = spinTo; draw(); } }, letGo() { spinTo = 0; if (still) { spin = 0; draw(); } },
    dispose() { cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect(); R.dispose(); }
  });
  return api;
}
