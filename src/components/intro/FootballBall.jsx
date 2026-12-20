// The DLH football. Pure SVG so it stays sharp at any size and needs no image files.
const PATCH_R = 76;   // distance of each dark patch from the centre
const PATCH_SIZE = 17;

// Pentagon with one vertex pointing at the ball's centre and a flat edge toward the rim.
const patches = Array.from({ length: 5 }, (_, i) => {
  const a = -90 + i * 72; // direction from centre, in degrees
  const cx = 100 + Math.cos((a * Math.PI) / 180) * PATCH_R;
  const cy = 100 + Math.sin((a * Math.PI) / 180) * PATCH_R;
  const pts = Array.from({ length: 5 }, (_, k) => {
    const v = ((a + 180 + k * 72) * Math.PI) / 180; // vertex k=0 points toward the centre
    return [cx + Math.cos(v) * PATCH_SIZE, cy + Math.sin(v) * PATCH_SIZE];
  });
  const inner = pts[0];
  const rim = [100 + Math.cos((a * Math.PI) / 180) * 98, 100 + Math.sin((a * Math.PI) / 180) * 98];
  const hub = [100 + Math.cos((a * Math.PI) / 180) * 37, 100 + Math.sin((a * Math.PI) / 180) * 37];
  return { points: pts.map((p) => p.join(',')).join(' '), inner, rim, hub };
});

export default function FootballBall() {
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ball-shade" cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#EEF1EE" />
          <stop offset="1" stopColor="#BFCBC3" />
        </radialGradient>
        <radialGradient id="ball-depth" cx="38%" cy="32%" r="75%">
          <stop offset="0.6" stopColor="#1A3727" stopOpacity="0" />
          <stop offset="1" stopColor="#1A3727" stopOpacity="0.38" />
        </radialGradient>
        <clipPath id="ball-clip"><circle cx="100" cy="100" r="97" /></clipPath>
      </defs>
      <circle cx="100" cy="100" r="97" fill="url(#ball-shade)" />
      <g clipPath="url(#ball-clip)">
        <g stroke="#1A3727" strokeWidth="2.200" strokeLinecap="round" fill="none" opacity="0.85">
          {patches.map((p, i) => (
            <g key={i}>
              <line x1={p.hub[0]} y1={p.hub[1]} x2={p.inner[0]} y2={p.inner[1]} />
              <line x1={p.inner[0] + (p.rim[0] - p.inner[0]) * 0.5} y1={p.inner[1] + (p.rim[1] - p.inner[1]) * 0.5} x2={p.rim[0]} y2={p.rim[1]} opacity="0" />
            </g>
          ))}
        </g>
        {patches.map((p, i) => <polygon key={i} points={p.points} fill="#244B35" stroke="#1A3727" strokeWidth="1.500" strokeLinejoin="round" />)}
        <circle cx="100" cy="100" r="36" fill="#244B35" stroke="#1A3727" strokeWidth="2.500" />
        <circle cx="100" cy="100" r="31" fill="none" stroke="#DCE9DF" strokeOpacity="0.35" strokeWidth="1" />
        <text x="100" y="101" textAnchor="middle" dominantBaseline="central" fill="#DCE9DF"
          style={{ fontFamily: "'Archivo Variable','Archivo',system-ui,sans-serif", fontWeight: 800, fontStretch: '75%', fontSize: 33, letterSpacing: '0.04em' }}>DLH</text>
        <circle cx="100" cy="100" r="97" fill="url(#ball-depth)" />
        <ellipse cx="70" cy="52" rx="30" ry="17" fill="#fff" opacity="0.5" transform="rotate(-28 70 52)" />
      </g>
      <circle cx="100" cy="100" r="97" fill="none" stroke="#1A3727" strokeWidth="3" />
    </svg>
  );
}
