import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import AvatarPicker from './AvatarPicker.jsx';
import { DEFAULT_AVATAR } from '../ui/Avatar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import useComingSoon from '../../hooks/useComingSoon.js';
import { TERMS_ROUTE } from '../../config/routes.js';
import { passwordStrength, validateSignup } from '../../services/auth/validation.js';
import useAuthForm from './useAuthForm.js';

const STRENGTH = ['', 'Weak', 'Fair', 'Good', 'Strong'];

export default function SignupForm() {
  const { register, closeAuth, openAuth } = useAuth();
  const toast = useToast();
  const soon = useComingSoon();
  const f = useAuthForm({
    initial: { username: '', email: '', password: '', confirm: '', avatar: DEFAULT_AVATAR, terms: false },
    validate: validateSignup,
    onSubmit: async (v, opts) => {
      const res = await register({ username: v.username, email: v.email, password: v.password, avatar: v.avatar }, opts);
      if (res.user) { toast.success('Account created.'); closeAuth(); }
      else { toast.success('Account created. Check your email to verify it.'); openAuth('login'); }
    },
  });
  const strength = passwordStrength(f.values.password);

  return (
    <form ref={f.formRef} onSubmit={f.submit} noValidate className="auth-form">
      <Field label="Username" name="username" autoComplete="username" autoCapitalize="off" spellCheck={false} maxLength={20}
        value={f.values.username} onChange={f.change('username')} onBlur={f.blur('username')} error={f.errors.username} />
      <Field label="Email address" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="off" spellCheck={false}
        value={f.values.email} onChange={f.change('email')} onBlur={f.blur('email')} error={f.errors.email} />
      <div className="auth-pair">
        <Field label="Password" name="password" type="password" autoComplete="new-password" autoCapitalize="off" spellCheck={false}
          value={f.values.password} onChange={f.change('password')} onBlur={f.blur('password')} error={f.errors.password}>
          <div className="meter" data-level={strength} aria-hidden="true"><i /><i /><i /><i /></div>
          <p className="visually-hidden" aria-live="polite">{strength ? `Password strength: ${STRENGTH[strength]}` : ''}</p>
        </Field>
        <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" autoCapitalize="off" spellCheck={false}
          value={f.values.confirm} onChange={f.change('confirm')} onBlur={f.blur('confirm')} error={f.errors.confirm} />
      </div>
      <AvatarPicker value={f.values.avatar} onChange={(id) => f.setValue('avatar', id)} error={f.errors.avatar} />
      <div className="field">
        <label className="check-row">
          <input type="checkbox" checked={f.values.terms} onChange={f.change('terms')} aria-invalid={!!f.errors.terms} aria-describedby={f.errors.terms ? 'terms-err' : undefined} />
          <span>I agree to the <button type="button" className="link-btn" onClick={() => soon(TERMS_ROUTE.title)}>Terms and Conditions</button></span>
        </label>
        {f.errors.terms && <p id="terms-err" className="field__error">{f.errors.terms}</p>}
      </div>
      {f.formError && <p className="form-error" role="alert">{f.formError}</p>}
      <Button type="submit" size="lg" loading={f.loading}>{f.loading ? 'Creating account…' : 'Create account'}</Button>
      <p className="auth-switch">Already have an account? <button type="button" className="link-btn" onClick={() => openAuth('login')}>Log in</button></p>
    </form>
  );
}
