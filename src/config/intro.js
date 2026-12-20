// Opening animation settings.
//   enabled:        set false to switch the intro off completely.
//   oncePerSession: false = plays on every page load. true = plays once per browser tab session.
//   liquid:         true = melting "goo" edges (prettier). false = plain circles (lighter on slow phones).
// URL overrides (handy while developing):  ?nointro  skips it,  ?intro  forces it.
export const INTRO = { enabled: true, oncePerSession: false, liquid: true };
const KEY = 'dlh-intro-seen';

export function shouldPlayIntro() {
  if (!INTRO.enabled || typeof window === 'undefined') return false;
  const q = new URLSearchParams(window.location.search);
  if (q.has('nointro')) return false;
  if (q.has('intro')) return true;
  if (INTRO.oncePerSession) {
    try { return !window.sessionStorage.getItem(KEY); } catch { return true; }
  }
  return true;
}
export function markIntroSeen() {
  try { window.sessionStorage.setItem(KEY, '1'); } catch { /* storage unavailable: fine */ }
}
