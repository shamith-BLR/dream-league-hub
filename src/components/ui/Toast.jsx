import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

const MAX_VISIBLE = 4;
const DURATION = { default: 3800, info: 4200, success: 3800, error: 5600 };

const ICONS = {
  success: <path d="M5 10.500l3.200 3.200L15 6.800" />,
  error: <path d="M10 5.500v5.500M10 14.200v.1" />,
  info: <path d="M10 9v5M10 6v.1" />,
  default: <path d="M10 9v5M10 6v.1" />,
};

function ToastItem({ toast, depth, onDismiss }) {
  const [paused, setPaused] = useState(false);
  const remaining = useRef(toast.duration);
  useEffect(() => {
    if (paused) return undefined;
    const started = Date.now();
    const t = setTimeout(() => onDismiss(toast.id), remaining.current);
    return () => { clearTimeout(t); remaining.current -= Date.now() - started; };
  }, [paused, toast.id, onDismiss]);

  // Older toasts recede slightly. Hovering or focusing the stack brings them all forward.
  const recede = paused ? 0 : depth;
  return (
    <motion.div
      layout="position"
      className={`toast toast--${toast.tone}`}
      role={toast.tone === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: Math.max(0.92, 1 - recede * 0.03), y: 0, scale: 1 - recede * 0.03 }}
      exit={{ opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.18 } }}
      transition={{ duration: 0.28, ease: [0.22, 0.8, 0.2, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <svg className="toast__icon" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8.500" className="toast__icon-ring" />
        <g fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round">{ICONS[toast.tone] || ICONS.default}</g>
      </svg>
      <div className="toast__text">
        {toast.title && <strong>{toast.title}</strong>}
        <span>{toast.message}</span>
      </div>
      <button className="toast__close" onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification">×</button>
      <i className="toast__bar" style={{ animationDuration: `${toast.duration}ms`, animationPlayState: paused ? 'paused' : 'running' }} />
    </motion.div>
  );
}

// push(message, { tone: 'default' | 'success' | 'error' | 'info', title, duration })
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => setItems((list) => list.filter((t) => t.id !== id)), []);
  const push = useCallback((message, { tone = 'default', title, duration } = {}) => {
    const id = ++counter.current;
    const toast = { id, message, title, tone, duration: duration || DURATION[tone] || DURATION.default };
    // A repeat of the same notice replaces the old one instead of piling up.
    setItems((list) => [...list.filter((t) => !(t.message === message && t.title === title && t.tone === tone)), toast].slice(-MAX_VISIBLE));
    return id;
  }, []);

  const value = useMemo(() => ({
    push, dismiss,
    success: (m, o) => push(m, { ...o, tone: 'success' }),
    error: (m, o) => push(m, { ...o, tone: 'error' }),
    info: (m, o) => push(m, { ...o, tone: 'info' }),
  }), [push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" aria-live="polite">
        <AnimatePresence initial={false}>
          {items.map((t, i) => <ToastItem key={t.id} toast={t} depth={items.length - 1 - i} onDismiss={dismiss} />)}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
