import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import { validateLogin } from '../../services/auth/validation.js';
import useAuthForm from './useAuthForm.js';

export default function LoginForm() {
  const { login, closeAuth, openAuth } = useAuth();
  const toast = useToast();
  const f = useAuthForm({
    initial: { email: '', password: '', remember: false },
    validate: validateLogin,
    onSubmit: async (v, opts) => { await login(v, opts); toast.success('Login successful.'); closeAuth(); },
  });

  return (
    <form ref={f.formRef} onSubmit={f.submit} noValidate className="auth-form">
      <Field label="Email address" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="off" spellCheck={false}
        value={f.values.email} onChange={f.change('email')} onBlur={f.blur('email')} error={f.errors.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" autoCapitalize="off" spellCheck={false}
        value={f.values.password} onChange={f.change('password')} error={f.errors.password} />
      <div className="auth-row">
        <label className="check-row"><input type="checkbox" checked={f.values.remember} onChange={f.change('remember')} /><span>Remember me</span></label>
        <button type="button" className="link-btn" onClick={() => openAuth('forgot')}>Forgot password?</button>
      </div>
      {f.formError && <p className="form-error" role="alert">{f.formError}</p>}
      <Button type="submit" size="lg" loading={f.loading}>{f.loading ? 'Logging in…' : 'Log in'}</Button>
      <p className="auth-switch">New here? <button type="button" className="link-btn" onClick={() => openAuth('signup')}>Create an account</button></p>
    </form>
  );
}
