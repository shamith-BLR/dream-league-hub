import { useState } from 'react';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { validateForgot } from '../../services/auth/validation.js';
import useAuthForm from './useAuthForm.js';

export default function ForgotForm() {
  const { requestPasswordReset, openAuth } = useAuth();
  const [sentTo, setSentTo] = useState('');
  const f = useAuthForm({
    initial: { email: '' },
    validate: validateForgot,
    onSubmit: async (v, opts) => { await requestPasswordReset({ email: v.email }, opts); setSentTo(v.email.trim()); },
  });

  if (sentTo) {
    return (
      <div className="auth-form">
        <p className="auth-lede" role="status">If an account exists for <strong>{sentTo}</strong>, a reset link is on its way. Check your inbox and spam folder.</p>
        <Button size="lg" onClick={() => openAuth('login')}>Back to log in</Button>
      </div>
    );
  }
  return (
    <form ref={f.formRef} onSubmit={f.submit} noValidate className="auth-form">
      <p className="auth-lede">Enter the email you signed up with and we will send you a link to choose a new password.</p>
      <Field label="Email address" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="off" spellCheck={false}
        value={f.values.email} onChange={f.change('email')} onBlur={f.blur('email')} error={f.errors.email} />
      {f.formError && <p className="form-error" role="alert">{f.formError}</p>}
      <Button type="submit" size="lg" loading={f.loading}>{f.loading ? 'Sending…' : 'Send reset link'}</Button>
      <p className="auth-switch"><button type="button" className="link-btn" onClick={() => openAuth('login')}>Back to log in</button></p>
    </form>
  );
}
