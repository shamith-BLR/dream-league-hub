import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthError } from '../../services/auth/index.js';
import { useToast } from '../ui/Toast.jsx';

// Shared behaviour for every auth form: values, touched-aware validation, toast + inline errors,
// loading state, cancellation on close, and mapping of server errors onto fields.
export default function useAuthForm({ initial, validate, onSubmit }) {
  const toast = useToast();
  const formRef = useRef(null);
  const abortRef = useRef(null);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const pressed = useRef(false);

  useEffect(() => {
    formRef.current?.querySelector('input')?.focus(); // keeps keyboard users oriented after switching views
    // Track whether a pointer is mid-press (see blur below).
    const down = () => { pressed.current = true; };
    const up = () => { pressed.current = false; };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
    return () => {
      abortRef.current?.abort();
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('pointerup', up, true);
      document.removeEventListener('pointercancel', up, true);
    };
  }, []);

  const focusFirstInvalid = () => requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());

  const change = useCallback((name) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      // Only ever clear or refresh errors that are already showing. Never add new ones while typing.
      setErrors((cur) => {
        if (!Object.keys(cur).length) return cur;
        const all = validate(next).errors;
        const out = {};
        for (const k of Object.keys(cur)) if (all[k]) out[k] = all[k];
        return out;
      });
      return next;
    });
    setFormError('');
  }, [validate]);

  const setValue = useCallback((name, value) => change(name)({ target: { value, type: 'text' } }), [change]);

  const blur = useCallback((name) => () => {
    if (!values[name]) return; // do not nag people who are just tabbing through
    const apply = () => {
      const message = validate(values).errors[name];
      setErrors((cur) => { const out = { ...cur }; if (message) out[name] = message; else delete out[name]; return out; });
    };
    // A new error line shifts the layout. If the blur came from pressing a button or avatar, showing it
    // now would move the target out from under the pointer and swallow the click. Wait until the press ends.
    if (pressed.current) document.addEventListener('pointerup', () => setTimeout(apply, 0), { once: true });
    else apply();
  }, [values, validate]);

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    const result = validate(values);
    if (Object.keys(result.errors).length) {
      setErrors(result.errors);
      toast.error(result.toast);
      focusFirstInvalid();
      return;
    }
    setErrors({}); setFormError('');
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    try {
      await onSubmit(values, { signal: ctrl.signal });
    } catch (err) {
      if (err?.name === 'AbortError' || ctrl.signal.aborted) return;
      const message = err instanceof AuthError ? err.message : 'Something went wrong. Please try again.';
      if (err instanceof AuthError && err.fieldErrors) { setErrors(err.fieldErrors); focusFirstInvalid(); }
      else setFormError(message);
      toast.error(message);
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  };

  return { values, errors, formError, loading, formRef, change, setValue, blur, submit };
}
