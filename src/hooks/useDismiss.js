import { useEffect, useRef } from 'react';

// Calls onDismiss on Escape, or on a pointer press outside every element in `refs`.
export default function useDismiss(open, onDismiss, refs) {
  const cb = useRef(onDismiss);
  cb.current = onDismiss;
  const list = useRef(refs);
  list.current = refs;
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (list.current.some((r) => r.current?.contains(e.target))) return;
      cb.current('outside');
    };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cb.current('escape'); } };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onPointer); document.removeEventListener('keydown', onKey); };
  }, [open]);
}
