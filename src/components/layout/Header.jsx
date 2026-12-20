import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Button from '../ui/Button.jsx';
import UserMenu from './UserMenu.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useDismiss from '../../hooks/useDismiss.js';
import { lockScroll } from '../../utils/scrollLock.js';
import { NAV_BREAKPOINT, ROUTES } from '../../config/routes.js';
import { ease } from '../ui/motion.jsx';

export function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#B4D658" />
      <path d="M16 8l7 5-2.7 8H11.700L9 13z" fill="#2B3A0A" />
      <path d="M16 8V4M23 13l4-1.500M20.300 21l2.500 3.500M11.700 21l-2.500 3.500M9 13l-4-1.500" stroke="#2B3A0A" strokeWidth="1.500" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const listVariants = { show: { transition: { staggerChildren: 0.035, delayChildren: 0.06 } }, hidden: {} };
const itemVariants = { hidden: { opacity: 0, y: -6 }, show: { opacity: 1, y: 0, transition: { duration: 0.22, ease } } };

export default function Header({ onSoon }) {
  const { isAuthenticated, isLoading, openAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  const btnRef = useRef(null);

  // Live pages navigate (only Home exists today); planned pages show a Coming soon notice.
  const go = (e, route) => {
    e.preventDefault();
    setOpen(false);
    if (route.status === 'soon') return onSoon(route.title);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeMenu = (why) => { setOpen(false); if (why === 'escape') btnRef.current?.focus(); };
  useDismiss(open, closeMenu, [headerRef]);

  useEffect(() => {
    if (!open) return undefined;
    const unlock = lockScroll();
    const mq = window.matchMedia(`(min-width: ${NAV_BREAKPOINT}px)`);
    const onChange = (e) => e.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => { unlock(); mq.removeEventListener('change', onChange); };
  }, [open]);

  const link = (r, extra = {}) => (
    <a className={`nav__link ${r.status === 'soon' ? 'is-soon' : ''}`} href={r.path} onClick={(e) => go(e, r)}
      aria-current={r.id === 'home' ? 'page' : undefined} data-soon={r.status === 'soon' ? 'Coming soon' : undefined} {...extra}>
      {r.label}
      {r.status === 'soon' && <span className="nav__soon" aria-hidden="true">Soon</span>}
    </a>
  );

  const authButtons = (cls) => (
    <div className={cls}>
      <Button variant="ghost" size="sm" onClick={() => openAuth('login')}>Log in</Button>
      <Button size="sm" onClick={() => openAuth('signup')}>Sign up</Button>
    </div>
  );

  return (
    <header className="site-header on-dark" ref={headerRef}>
      <div className="container nav">
        <a className="brand" href="/" aria-label="Dream League Hub home" onClick={(e) => go(e, ROUTES[0])}>
          <BrandMark /><span>Dream League Hub</span>
        </a>

        <nav className="nav__main" aria-label="Main">
          <ul className="nav__list">{ROUTES.map((r) => <li key={r.id}>{link(r)}</li>)}</ul>
        </nav>

        <div className="nav__actions">
          {isLoading ? <span className="nav__placeholder" aria-hidden="true" />
            : isAuthenticated ? <UserMenu onSoon={onSoon} />
            : authButtons('nav__auth')}
          <button ref={btnRef} className={`burger ${open ? 'is-open' : ''}`} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
            <span /><span /><span />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div key="scrim" className="mobile-scrim" onPointerDown={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
            <motion.div key="panel" id="mobile-menu" className="mobile-menu" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }}>
              <div className="mobile-menu__scroll">
                <nav aria-label="Mobile">
                  <motion.ul variants={listVariants} initial="hidden" animate="show">
                    {ROUTES.map((r) => <motion.li key={r.id} variants={itemVariants}>{link(r)}</motion.li>)}
                  </motion.ul>
                </nav>
                {!isAuthenticated && !isLoading && (
                  <motion.div className="mobile-menu__auth" variants={itemVariants} initial="hidden" animate="show">
                    <Button variant="secondary" onClick={() => { setOpen(false); openAuth('login'); }}>Log in</Button>
                    <Button onClick={() => { setOpen(false); openAuth('signup'); }}>Sign up</Button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
