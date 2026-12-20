import { useEffect, useRef, useState } from 'react';
import FootballBall from './FootballBall.jsx';

/*
 * A real 3D football, drawn by a fragment shader (WebGL2, no libraries).
 *
 * For every pixel the shader finds the point on a lit sphere, rotates it into the ball's own frame,
 * and works out which panel of a truncated icosahedron (12 pentagons + 20 hexagons) it falls on.
 * The face a ray hits is the one with the largest dot(d, normal) / inradius, which is exact, so the
 * panels and seams are geometrically correct from any angle. "DLH" is printed on one hexagon.
 *
 * Orientation comes from framer-motion values (degrees), so the parent animates yaw/pitch/roll like
 * any other value. If WebGL2 is unavailable the flat SVG ball is shown instead.
 */

const PHI = (1 + Math.sqrt(5)) / 2;
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Panel centres, expressed in a frame where hexagon 0 faces the camera and a pentagon sits above it.
function buildCentres() {
  const ico = [];
  for (const a of [-1, 1]) for (const b of [-PHI, PHI]) ico.push([0, a, b], [a, b, 0], [b, 0, a]);
  const faces = [];
  const near = (p, q) => Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - 2) < 1e-6;
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
    if (near(ico[i], ico[j]) && near(ico[j], ico[k]) && near(ico[i], ico[k])) {
      faces.push({ c: unit([0, 1, 2].map((n) => ico[i][n] + ico[j][n] + ico[k][n])), v: [ico[i], ico[j], ico[k]] });
    }
  }
  const z = faces[0].c;
  const top = unit(faces[0].v[0]);
  const y = unit([top[0] - z[0] * dot(top, z), top[1] - z[1] * dot(top, z), top[2] - z[2] * dot(top, z)]);
  const x = cross(y, z);
  const toFrame = (v) => [dot(v, x), dot(v, y), dot(v, z)];
  return {
    pent: new Float32Array(ico.flatMap((v) => toFrame(unit(v)))),
    hex: new Float32Array(faces.flatMap((f) => toFrame(f.c))),
  };
}

const VERT = `#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform mat3 uRot;
uniform vec3 uV[12];
uniform vec3 uF[20];
uniform sampler2D uDecal;
out vec4 outColor;

const float INR_P = 2.327;   // inradius of a pentagon face (edge length 1)
const float INR_H = 2.263;   // inradius of a hexagon face
const float DECAL_R = 0.335; // radius of the DLH roundel (radians, approx.)

const vec3 OLIVE_950 = vec3(0.094, 0.125, 0.020);
const vec3 OLIVE_900 = vec3(0.169, 0.227, 0.039);
const vec3 OLIVE_300 = vec3(0.706, 0.839, 0.345);
const vec3 OLIVE_100 = vec3(0.851, 0.925, 0.604);
const vec3 LEATHER   = vec3(0.965, 0.980, 0.905);

void main() {
  vec2 p = (gl_FragCoord.xy / uRes) * 2.0 - 1.0;
  float rr = length(p);
  float px = 2.0 / uRes.x;
  float alpha = clamp((1.0 - rr) / px, 0.0, 1.0);
  if (alpha <= 0.0) { outColor = vec4(0.0); return; }

  vec3 n = vec3(p, sqrt(max(1.0 - rr * rr, 0.0)));   // surface normal in view space
  vec3 d = uRot * n;                                  // the same point in the ball's own frame

  // Which panel is this? Best and runner-up give us the nearest seam.
  float best = -1e9, second = -1e9; bool bestPent = false;
  for (int i = 0; i < 12; i++) {
    float s = dot(d, uV[i]) / INR_P;
    if (s > best) { second = best; best = s; bestPent = true; } else if (s > second) { second = s; }
  }
  for (int i = 0; i < 20; i++) {
    float s = dot(d, uF[i]) / INR_H;
    if (s > best) { second = best; best = s; bestPent = false; } else if (s > second) { second = s; }
  }
  float e = best - second;                            // 0 on a seam
  float aa = fwidth(e) * 1.2 + 0.0015;
  float seam = 1.0 - smoothstep(0.011, 0.011 + aa, e);
  float occl = smoothstep(0.0, 0.09, e);              // darkening that sinks the seams

  vec3 base = bestPent ? mix(OLIVE_900, OLIVE_950, 0.35) : LEATHER;
  base *= mix(0.80, 1.0, occl);

  // DLH roundel, printed on the hexagon that faces the camera at rest.
  if (d.z > 0.0) {
    float rad = length(d.xy) / DECAL_R;
    float w = fwidth(rad) * 1.2 + 0.002;
    float disc = 1.0 - smoothstep(1.0 - w, 1.0, rad);
    float ring = smoothstep(0.84 - w, 0.84, rad) * (1.0 - smoothstep(0.90 - w, 0.90, rad));
    vec4 t = texture(uDecal, vec2(d.x / DECAL_R * 0.5 + 0.5, 0.5 - d.y / DECAL_R * 0.5));
    vec3 roundel = mix(OLIVE_900, OLIVE_300, ring * 0.9);
    roundel = mix(roundel, OLIVE_100, t.a);
    base = mix(base, roundel, disc);
    seam *= 1.0 - disc;
  }
  base = mix(base, OLIVE_950, seam * 0.9);

  // Lighting: key light up-left, soft sky/ground ambient, lime bounce from the pitch.
  vec3 L = normalize(vec3(-0.45, 0.62, 0.64));
  float diff = max(dot(n, L), 0.0);
  float amb = 0.40 + 0.17 * n.y;
  vec3 lit = base * (amb + 0.80 * diff);
  lit += base * vec3(0.55, 0.72, 0.16) * 0.20 * max(-n.y, 0.0);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float nh = max(dot(n, H), 0.0);
  float gloss = pow(nh, 80.0) * 0.60 + pow(nh, 9.0) * 0.07;
  lit += vec3(1.0, 1.0, 0.93) * gloss * mix(0.35, 1.0, occl) * (1.0 - seam);
  lit *= mix(0.55, 1.0, smoothstep(0.0, 0.6, n.z));                // limb darkening
  lit += OLIVE_300 * 0.16 * pow(1.0 - n.z, 3.0);                   // lime rim light

  outColor = vec4(lit * alpha, alpha);
}`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src); gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
  return sh;
}

function makeDecal() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 512);
  g.fillStyle = '#fff';
  g.font = '800 210px "Archivo Variable", Archivo, system-ui, sans-serif';
  if ('fontStretch' in g) g.fontStretch = 'condensed';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('DLH', 256, 268);
  return c;
}

// Rows of R = Rz(roll) * Rx(pitch) * Ry(yaw), flattened. Passed as a column-major uniform it becomes R^T,
// which is exactly what the shader needs to take a view-space point back into the ball's frame.
function rotationRows(yaw, pitch, roll) {
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const [cx, sx] = [Math.cos(pitch), Math.sin(pitch)];
  const [cz, sz] = [Math.cos(roll), Math.sin(roll)];
  const RY = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
  const RX = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
  const RZ = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  const mul = (A, B) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; return o; };
  return new Float32Array(mul(RZ, mul(RX, RY)));
}

const RAD = Math.PI / 180;

export default function Ball3D({ yaw, pitch, roll, lookX, lookY }) {
  const ref = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    let gl;
    try { gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); } catch { gl = null; }
    if (!gl) { setFallback(true); return undefined; }

    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) { console.warn('3D ball unavailable, using flat artwork.', err); setFallback(true); return undefined; }

    gl.useProgram(prog);
    const u = (name) => gl.getUniformLocation(prog, name);
    const centres = buildCentres();
    gl.uniform3fv(u('uV'), centres.pent);
    gl.uniform3fv(u('uF'), centres.hex);
    gl.uniform1i(u('uDecal'), 0);
    const uRes = u('uRes'); const uRot = u('uRot');
    gl.bindVertexArray(gl.createVertexArray());

    const tex = gl.createTexture();
    const uploadDecal = () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, makeDecal());
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    uploadDecal();

    let raf = 0; let alive = true;
    const draw = () => {
      raf = 0;
      if (!alive) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      const a = (mv) => (mv ? mv.get() : 0) * RAD;
      gl.uniformMatrix3fv(uRot, false, rotationRows(a(yaw) + a(lookX), a(pitch) + a(lookY), a(roll)));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const schedule = () => { if (!raf && alive) raf = requestAnimationFrame(draw); };
    const offs = [yaw, pitch, roll, lookX, lookY].filter(Boolean).map((mv) => mv.on('change', schedule));
    const ro = new ResizeObserver(schedule); ro.observe(canvas);
    // Redraw once the brand font has loaded so the lettering is crisp.
    document.fonts?.load('800 100px "Archivo Variable"').then(() => { if (alive) { uploadDecal(); schedule(); } }).catch(() => {});
    schedule();

    return () => { alive = false; cancelAnimationFrame(raf); offs.forEach((off) => off()); ro.disconnect(); };
  }, [yaw, pitch, roll, lookX, lookY]);

  if (fallback) return <FootballBall />;
  return <canvas ref={ref} className="ball3d" aria-hidden="true" />;
}
