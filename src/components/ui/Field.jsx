import { forwardRef, useId, useState } from 'react';

// Labelled text input with inline error, hint and optional show/hide for passwords.
const Field = forwardRef(function Field({ label, error, hint, type = 'text', children, className = '', ...input }, ref) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === 'password';
  const describedBy = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input ref={ref} id={id} type={isPassword && shown ? 'text' : type} className={`input ${isPassword ? 'input--has-action' : ''}`} aria-invalid={!!error} aria-describedby={describedBy} {...input} />
        {isPassword && (
          <button type="button" className="input-action" onClick={() => setShown((v) => !v)} aria-pressed={shown} aria-label={shown ? 'Hide password' : 'Show password'}>
            {shown ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="field__hint">{hint}</p>}
      {error && <p id={`${id}-err`} className="field__error">{error}</p>}
    </div>
  );
});
export default Field;
