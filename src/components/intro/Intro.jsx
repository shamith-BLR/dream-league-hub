import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motion, motionValue, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import Ball3D from './Ball3D.jsx';
import { lockScroll } from '../../utils/scrollLock.js';
import { INTRO } from '../../config/intro.js';

/*
 * Opening sequence:  idle (ball floats)  ->  drop (3 bounces + liquid splashes; the ball only jumps and spins, it never changes shape)  ->  open (liquid spreads and reveals the page)
 *
 * The "liquid" is an SVG goo filter (blur + alpha contrast) applied to circles, so nearby circles melt together.
 * The reveal is an SVG mask: the dark intro screen has liquid-shaped holes that grow until the page shows through.
 * No extra libraries: only framer-motion, which the project already uses.
 */

const IMPACTS = [0.36, 0.72, 0.92, 1]; // when the ball hits the floor, as a fraction of the drop
const DROP_TIMES = [0, 0.36, 0.55, 0.72, 0.83, 0.92, 0.96, 1];
const DROP_EASE = ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'];
const DROP_SECONDS = 2.1;
const FLOOR_GAP = 26; // space between the ball and the bottom edge of the screen
const STRENGTH = [1, 0.55, 0.3, 0.15];
// Satellite blobs around the main circle give the liquid front a lumpy, organic edge: [dx, dy (screen fractions), reach, delay]
const BLOBS = [[-0.3, -0.05, 0.8, 0.05], [0.32, -0.1, 0.85, 0.1], [-0.12, -0.34, 0.75, 0.16], [0.18, -0.4, 0.7, 0.2], [-0.42, 0.02, 0.7, 0.12], [0.44, 0.0, 0.72, 0.08]];

const measure = () => ({ w: document.documentElement.clientWidth, h: window.innerHeight });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function rng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// A satellite blob that starts at the ball and drifts outward as the liquid spreads.
function Blob({ spread, r, x0, y0, dx, dy }) {
  const cx = useTransform(spread, (v) => x0 + dx * v);
  const cy = useTransform(spread, (v) => y0 + dy * v);
  return <motion.circle cx={cx} cy={cy} r={r} />;
}

export default function Intro({ onDone }) {
  const reduce = useReducedMotion();
  const [dims, setDims] = useState(measure);
  const [phase, setPhase] = useState('idle');
  const [splashes, setSplashes] = useState([]);
  const [hits, setHits] = useState(0);

  const size = Math.round(Math.min(Math.max(Math.min(dims.w, dims.h) * 0.36, 160), 260));
  const D = dims.h / 2 - size / 2 - FLOOR_GAP; // distance the ball falls
  const geo = useRef({});
  geo.current = { ...dims, size, D };

  const y = useMotionValue(0);
  const yaw = useMotionValue(0);     // degrees, spin about the vertical axis
  const pitch = useMotionValue(0);   // degrees, forward/back tumble
  const roll = useMotionValue(0);
  const lookRawX = useMotionValue(0);
  const lookRawY = useMotionValue(0);
  const lookX = useSpring(lookRawX, { stiffness: 70, damping: 16, mass: 0.6 });  // ball turns to face the cursor
  const lookY = useSpring(lookRawY, { stiffness: 70, damping: 16, mass: 0.6 });
  const ballOpacity = useMotionValue(1);
  const fade = useMotionValue(1);
  const spread = useMotionValue(0);
  const radii = useRef(null);
  if (!radii.current) radii.current = Array.from({ length: BLOBS.length + 1 }, () => motionValue(0));
  const shadowScale = useTransform(y, [0, Math.max(D, 1)], [0.55, 1]);
  const shadowOpacity = useTransform(y, [0, Math.max(D, 1)], [0.18, 0.5]);

  const btnRef = useRef(null);
  const phaseRef = useRef('idle');
  const mounted = useRef(true);
  const leaving = useRef(false);
  const timers = useRef([]);
  const controls = useRef([]);
  const done = useRef(false);

  const finish = useCallback(() => { if (done.current) return; done.current = true; onDone(); }, [onDone]);
  const track = (c) => { controls.current.push(c); return c; };
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };

  useEffect(() => {
    mounted.current = true;
    const unlock = lockScroll();
    window.scrollTo(0, 0);
    document.documentElement.classList.add('intro-active');
    const onResize = () => { if (phaseRef.current === 'idle') setDims(measure()); };
    const onMove = (e) => {
      if (phaseRef.current !== 'idle') return;
      lookRawX.set((e.clientX / window.innerWidth - 0.5) * 2 * 24);
      lookRawY.set((e.clientY / window.innerHeight - 0.5) * 2 * 14);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove);
    return () => {
      mounted.current = false;
      unlock();
      document.documentElement.classList.remove('intro-active');
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      timers.current.forEach(clearTimeout);
      controls.current.forEach((c) => c.stop?.());
    };
  }, []);

  // Idle: the ball hovers and wobbles gently.
  const idle = useRef([]);
  useEffect(() => {
    if (reduce) return undefined;
    idle.current = [
      animate(y, [0, -12, 0], { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }),
      animate(yaw, [-16, 16, -16], { duration: 6, repeat: Infinity, ease: 'easeInOut' }),
      animate(pitch, [-5, 5, -5], { duration: 7.5, repeat: Infinity, ease: 'easeInOut' }),
    ];
    return () => idle.current.forEach((c) => c.stop());
  }, [reduce, y, yaw, pitch]);

  const addSplash = (k) => {
    const { w, h } = geo.current;
    const r = rng(k * 97 + 13);
    const s = STRENGTH[k];
    const x0 = w / 2; const y0 = h - FLOOR_GAP - 4;
    const drops = Array.from({ length: 8 }, (_, i) => {
      const vx = (r() * 2 - 1) * 170 * (0.45 + 0.55 * s);
      const vy = -(160 + r() * 190) * (0.35 + 0.65 * s);
      const g = 1100; const T = (-2 * vy) / g; const r0 = 4.5 + r() * 6 * (0.6 + 0.4 * s);
      const n = 8; const pts = Array.from({ length: n }, (_, j) => { const t = (T * j) / (n - 1); return { x: x0 + vx * t, y: y0 + vy * t + 0.5 * g * t * t, rr: r0 * (1 - 0.7 * (j / (n - 1))) }; });
      return { id: `${k}-${i}`, cx: pts.map((p) => p.x), cy: pts.map((p) => p.y), r: pts.map((p) => p.rr), T };
    });
    setSplashes((list) => [...list, ...drops]);
    setHits(k + 1);
  };

  const enter = async () => {
    if (phaseRef.current !== 'idle' || leaving.current) return;
    phaseRef.current = 'drop'; setPhase('drop');
    idle.current.forEach((c) => c.stop());

    if (reduce) { leaving.current = true; await track(animate(fade, 0, { duration: 0.4 })); return finish(); }

    const { D: d } = geo.current;
    const opts = { duration: DROP_SECONDS, times: DROP_TIMES };
    const drop = track(animate(y, [null, d, d * 0.54, d, d * 0.84, d, d * 0.95, d], { ...opts, ease: DROP_EASE }));
    // The ball keeps its exact size: it only moves vertically and spins in 3D, landing with DLH facing front (720 and 360 degrees are whole turns).
    track(animate(yaw, [null, 720], { duration: DROP_SECONDS * 0.97, ease: 'easeOut' }));
    track(animate(pitch, [null, 360], { duration: DROP_SECONDS * 0.97, ease: 'easeOut' }));
    track(animate(lookRawX, 0, { duration: 0.2 }));
    track(animate(lookRawY, 0, { duration: 0.2 }));
    IMPACTS.forEach((t, k) => later(() => mounted.current && addSplash(k), t * DROP_SECONDS * 1000 - 20));
    await drop;
    if (!mounted.current || leaving.current) return;

    await wait(180);
    if (!mounted.current || leaving.current) return;
    phaseRef.current = 'open'; setPhase('open');
    const { w, h, size: sz } = geo.current;
    const cx = w / 2; const cy = h - FLOOR_GAP - sz / 2;
    const R = Math.hypot(Math.max(cx, w - cx), cy) + 160;
    track(animate(ballOpacity, 0, { duration: 0.5, ease: 'easeIn' }));
    const ease = [0.65, 0, 0.35, 1];
    const all = [track(animate(radii.current[0], R, { duration: 1.5, ease })), track(animate(spread, 1, { duration: 1.4, ease }))];
    BLOBS.forEach(([, , reach, delay], i) => all.push(track(animate(radii.current[i + 1], R * reach, { duration: 1.5 - delay, delay, ease }))));
    await Promise.all(all);
    if (mounted.current) finish();
  };

  const skip = async () => {
    if (leaving.current) return;
    leaving.current = true;
    idle.current.forEach((c) => c.stop());
    controls.current.forEach((c) => c.stop?.());
    timers.current.forEach(clearTimeout);
    await animate(fade, 0, { duration: 0.35 });
    if (mounted.current) finish();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') skip();
      else if ((e.key === 'Enter' || e.key === ' ') && phaseRef.current === 'idle' && !e.target.closest?.('.intro__skip')) { e.preventDefault(); enter(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const { w, h } = dims;
  const holeX = w / 2; const holeY = h - FLOOR_GAP - size / 2;
  const hintTop = h / 2 + size / 2 + 30;

  return (
    <motion.div className="intro" style={{ opacity: fade }} role="dialog" aria-modal="true" aria-label="Welcome to Dream League Hub">
      <svg className="intro__svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id="dlh-goo" filterUnits="userSpaceOnUse" x="0" y="0" width={w} height={h} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
          </filter>
          <filter id="dlh-goo-sm" filterUnits="userSpaceOnUse" x="0" y="0" width={w} height={h} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
          </filter>
          <radialGradient id="dlh-bg" cx="50%" cy="46%" r="78%"><stop offset="0" stopColor="#4D6B17" /><stop offset="0.55" stopColor="#2B3A0A" /><stop offset="1" stopColor="#182005" /></radialGradient>
          <pattern id="dlh-stripes" width="140" height="10" patternUnits="userSpaceOnUse"><rect width="70" height="10" fill="#D9EC9A" opacity="0.045" /></pattern>
          <mask id="dlh-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
            <rect width={w} height={h} fill="#fff" />
            <g filter={INTRO.liquid ? 'url(#dlh-goo)' : undefined} fill="#000">
              <motion.circle cx={holeX} cy={holeY} r={radii.current[0]} />
              {BLOBS.map(([dx, dy], i) => <Blob key={i} spread={spread} r={radii.current[i + 1]} x0={holeX} y0={holeY} dx={dx * w} dy={dy * h} />)}
            </g>
          </mask>
        </defs>

        <g mask="url(#dlh-reveal)">
          <rect width={w} height={h} fill="url(#dlh-bg)" />
          <rect width={w} height={h} fill="url(#dlh-stripes)" />
          <g fill="none" stroke="#D9EC9A" strokeOpacity="0.14" strokeWidth="2">
            <circle cx={w / 2} cy={h / 2} r={Math.min(w, h) * 0.32} />
            <line x1="0" y1={h / 2} x2={w} y2={h / 2} />
          </g>
        </g>

        <motion.g initial={false} animate={{ opacity: phase === 'open' ? 0 : 1 }} transition={{ duration: 0.4 }}>
          <motion.ellipse cx={w / 2} cy={h - FLOOR_GAP + 2} rx={size * 0.5} ry={size * 0.07} fill="#0A1002" style={{ scaleX: shadowScale, opacity: shadowOpacity, transformBox: 'fill-box', transformOrigin: 'center' }} />
          <g filter={INTRO.liquid ? 'url(#dlh-goo-sm)' : undefined} fill="#B4D658">
            {hits > 0 && <motion.ellipse cx={w / 2} cy={h - FLOOR_GAP + 2} initial={{ rx: 0, ry: 0 }} animate={{ rx: 26 + hits * 38, ry: 5 + hits * 2.600 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }} />}
            {splashes.map((d) => (
              <motion.circle key={d.id} initial={{ cx: d.cx[0], cy: d.cy[0], r: 0 }} animate={{ cx: d.cx, cy: d.cy, r: d.r }} transition={{ duration: d.T, ease: 'linear', times: d.cx.map((_, j) => j / (d.cx.length - 1)) }} />
            ))}
          </g>
        </motion.g>
      </svg>

      <motion.p className="intro__brand" animate={{ opacity: phase === 'idle' ? 1 : 0 }} transition={{ duration: 0.3 }}>Dream League Hub</motion.p>

      <div className="intro__stage">
        <motion.div style={{ y, opacity: ballOpacity }}>
          <button ref={btnRef} type="button" className="intro__ball" style={{ width: size, height: size }} onClick={enter} aria-label="Enter Dream League Hub. Activate the ball to kick off.">
            <Ball3D yaw={yaw} pitch={pitch} roll={roll} lookX={lookX} lookY={lookY} />
          </button>
        </motion.div>
      </div>

      <motion.p className="intro__hint" style={{ top: hintTop }} initial={{ opacity: 0 }} animate={{ opacity: phase === 'idle' ? 1 : 0 }} transition={{ duration: 0.3, delay: phase === 'idle' ? 0.6 : 0 }} aria-hidden="true">
        {typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches ? 'Tap the ball to kick off' : 'Click the ball to kick off'}
      </motion.p>
      <motion.button type="button" className="intro__skip" onClick={skip} animate={{ opacity: phase === 'open' ? 0 : 1 }} transition={{ duration: 0.25 }}>Skip intro</motion.button>
    </motion.div>
  );
}
