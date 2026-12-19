import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Button from '../ui/Button.jsx';
import { NAV } from '../../data/home.js';

export function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#244B35" />
      <path d="M16 8l7 5-2.7 8H11.700L9 13z" fill="#DCE9DF" />
      <path d="M16 8V4M23 13l4-1.500M20.300 21l2.500 3.500M11.700 21l-2.500 3.500M9 13l-4-1.500" stroke="#DCE9DF" strokeWidth="1.500" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function Header({ onSoon, onJoin }) {
  const [open, setOpen] = useState(false);
  const go = (e, item) => { e.preventDefault(); setOpen(false); onSoon(item.title); };

  const links = NAV.map((item) => (
    <li key={item.href}>
      <a className="nav__link" href={item.href} onClick={(e) => go(e, item)}>{item.label}</a>
    </li>
  ));

  return (
    <header className="site-header">
      <div className="container nav">
        <a className="brand" href="#" aria-label="Dream League Hub home"><BrandMark />Dream League Hub</a>
        <nav aria-label="Main"><ul className="nav__list">{links}</ul></nav>
        <div className="nav__actions">
          <Button size="sm" onClick={onJoin}>Join the community</Button>
          <button className="icon-btn nav__menu-btn" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
            {open ? '×' : '☰'}
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id="mobile-menu" className="mobile-menu" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.26 }}>
            <nav aria-label="Mobile"><ul>{links}<li style={{ paddingTop: '1rem' }}><Button onClick={() => { setOpen(false); onJoin(); }}>Join the community</Button></li></ul></nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
