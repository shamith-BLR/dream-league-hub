import { useCallback, useEffect, useRef, useState } from 'react';
import Intro from './Intro.jsx';
import { markIntroSeen, shouldPlayIntro } from '../../config/intro.js';

// Shows the opening animation over the site. While it plays, the page underneath is made inert,
// so keyboard and screen-reader users cannot wander into content they cannot see.
export default function IntroGate({ children }) {
  const [active, setActive] = useState(shouldPlayIntro);
  const wrap = useRef(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (active) el.setAttribute('inert', ''); else el.removeAttribute('inert');
  }, [active]);
  const done = useCallback(() => { markIntroSeen(); setActive(false); }, []);
  return (
    <>
      <div ref={wrap} style={{ display: 'contents' }}>{children}</div>
      {active && <Intro onDone={done} />}
    </>
  );
}
