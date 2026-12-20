// Preset profile avatars. The server stores only the id. Add new ones here.
const G = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const AVATARS = [
  { id: 'ball', label: 'Football', bg: '#2B3A0A', fg: '#D9EC9A', glyph: <g {...G}><circle cx="16" cy="16" r="9" /><path d="M16 11l4 3-1.5 4.5h-5L12 14z" /><path d="M16 11V7M20 14l4-1.5M18.500 18.500l2.500 3.500M13.500 18.500L11 22M12 14l-4-1.500" /></g> },
  { id: 'boot', label: 'Boot', bg: '#4D6B17', fg: '#F4F9DE', glyph: <g {...G}><path d="M10 6h7v8.500c0 1 .5 1.600 1.500 2L25 19c1.200.5 1.800 1.400 1.800 2.600V23H8V9a3 3 0 0 1 2-3z" /><path d="M8 23v2.500M13 23v2.500M18 23v2.500M23 23v2.500M13 11h4M13 14h4" /></g> },
  { id: 'trophy', label: 'Trophy', bg: '#B4D658', fg: '#2B3A0A', glyph: <g {...G}><path d="M11 7h10v6a5 5 0 0 1-10 0z" /><path d="M11 9H7.500v1.500A3.500 3.500 0 0 0 11 14M21 9h3.500v1.500A3.500 3.500 0 0 1 21 14M16 18v4M12 25h8M13 22h6" /></g> },
  { id: 'whistle', label: 'Whistle', bg: '#7A9F2A', fg: '#182005', glyph: <g {...G}><circle cx="12" cy="19" r="6" /><path d="M16 14.500l9-3v5l-8 1.500" /><circle cx="12" cy="19" r="1.500" /></g> },
  { id: 'shield', label: 'Club badge', bg: '#182005', fg: '#D9EC9A', glyph: <g {...G}><path d="M16 6l8 3v7c0 5-3.500 8-8 10-4.500-2-8-5-8-10V9z" /><path d="M16 11v10M12 15h8" /></g> },
  { id: 'shirt', label: 'Shirt', bg: '#D9EC9A', fg: '#2B3A0A', glyph: <g {...G}><path d="M11 6L5 10l2.500 4L10 13v13h12V13l2.500 1L27 10l-6-4a5 5 0 0 1-10 0z" /></g> },
  { id: 'flag', label: 'Corner flag', bg: '#4D6B17', fg: '#D9EC9A', glyph: <g {...G}><path d="M12 27V6" /><path d="M12 7l11 4-11 4" /><path d="M9 27h6" /></g> },
  { id: 'star', label: 'Star', bg: '#B4D658', fg: '#2B3A0A', glyph: <g {...G}><path d="M16 6l3 6.500 7 .8-5.200 4.800 1.500 7L16 21.500 9.700 25l1.500-7L6 13.300l7-.8z" /></g> },
];

export const DEFAULT_AVATAR = AVATARS[0].id;
const byId = Object.fromEntries(AVATARS.map((a) => [a.id, a]));

// Renders a preset avatar, or the user's initial when the id is unknown or missing.
export default function Avatar({ id, name = '', size = 36, className = '' }) {
  const a = byId[id];
  const style = { width: size, height: size };
  if (!a) {
    return <span className={`avatar avatar--initial ${className}`} style={{ ...style, fontSize: size * 0.42 }} aria-hidden="true">{(name.trim()[0] || '?').toUpperCase()}</span>;
  }
  return (
    <span className={`avatar ${className}`} style={{ ...style, background: a.bg, color: a.fg }} aria-hidden="true">
      <svg viewBox="0 0 32 32" width={size * 0.66} height={size * 0.66}>{a.glyph}</svg>
    </span>
  );
}
