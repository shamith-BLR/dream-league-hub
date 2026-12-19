import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Avatar from '../ui/Avatar.jsx';
import Spinner from '../ui/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import useDismiss from '../../hooks/useDismiss.js';
import { ACCOUNT_ROUTES } from '../../config/routes.js';
import { ease } from '../ui/motion.jsx';

export default function UserMenu({ onSoon }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrapRef = useRef(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const close = (returnFocus = true) => { setOpen(false); if (returnFocus) btnRef.current?.focus(); };
  useDismiss(open, (why) => close(why === 'escape'), [wrapRef]);

  const items = () => [...(menuRef.current?.querySelectorAll('[role="menuitem"]:not([disabled])') || [])];
  useEffect(() => { if (open) requestAnimationFrame(() => items()[0]?.focus()); }, [open]);

  const onMenuKey = (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    const go = { ArrowDown: (i + 1) % list.length, ArrowUp: (i - 1 + list.length) % list.length, Home: 0, End: list.length - 1 }[e.key];
    if (go !== undefined) { e.preventDefault(); list[go]?.focus(); }
    else if (e.key === 'Tab') close(false);
  };

  const onBtnKey = (e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } };

  const pick = (route) => { close(false); onSoon(route.title); };

  const doLogout = async () => {
    setBusy(true);
    try {
      await logout();
      setOpen(false);
      toast.success(user.preview ? 'Preview closed.' : 'Logged out successfully.');
    } catch (err) {
      toast.error(err?.message || 'Could not log out. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <div className="user-menu" ref={wrapRef}>
      <button ref={btnRef} className="user-btn" aria-haspopup="menu" aria-expanded={open} aria-label={`Account menu for ${user.username}`} onClick={() => setOpen((v) => !v)} onKeyDown={onBtnKey}>
        <Avatar id={user.avatar} name={user.username} size={36} />
        <svg className="user-btn__caret" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.500l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div ref={menuRef} className="user-menu__panel" role="menu" aria-label="Account" onKeyDown={onMenuKey}
            initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={{ duration: 0.18, ease }}>
            <div className="user-menu__who">
              <Avatar id={user.avatar} name={user.username} size={44} />
              <div>
                <strong>{user.username}</strong>
                <span>{user.email}</span>
              </div>
            </div>
            {user.preview && <p className="user-menu__preview">UI preview only. This is not a real session.</p>}
            <ul>
              {ACCOUNT_ROUTES.map((r) => (
                <li key={r.id} role="none"><a role="menuitem" href={r.path} onClick={(e) => { e.preventDefault(); pick(r); }}>{r.label}</a></li>
              ))}
            </ul>
            <div className="user-menu__sep" role="separator" />
            <button role="menuitem" className="user-menu__logout" onClick={doLogout} disabled={busy}>
              {busy && <Spinner />}{busy ? 'Logging out…' : 'Logout'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
