import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ease } from './motion.jsx';
import { lockScroll } from '../../utils/scrollLock.js';

const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';

export default function Modal({ open, onClose, title, size = 'md', children }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  closeRef.current = onClose;
  const openerRef = useRef(null);

  // Remember what had focus BEFORE anything inside the dialog (e.g. an autofocused field) steals it.
  useLayoutEffect(() => { if (open) openerRef.current = document.activeElement; }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = openerRef.current;
    const dialog = dialogRef.current;
    const unlock = lockScroll();
    (dialog.querySelector('input,select,textarea') || dialog).focus();

    const onKey = (e) => {
      if (e.key === 'Escape') return closeRef.current();
      if (e.key !== 'Tab') return undefined;
      const nodes = [...dialog.querySelectorAll(FOCUSABLE)];
      if (!nodes.length) return undefined;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return undefined;
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      unlock();
      if (previous?.isConnected) previous.focus?.();
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={dialogRef}
            className={`modal modal--${size}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.24, ease }}
          >
            <header className="modal__head">
              <h2 id={titleId}>{title}</h2>
              <button className="icon-btn" onClick={onClose} aria-label="Close dialog">×</button>
            </header>
            <div className="modal__body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
