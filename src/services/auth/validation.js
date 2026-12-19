// Pure validation. Each result is { errors: { field: message }, toast: shortMessage | null }.
// "message" is the detailed inline text; "toast" is the short summary for the first problem.

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;

export const checks = {
  email: (v) => (EMAIL_RE.test(v.trim()) ? null : { message: 'Enter a valid email address, like name@example.com.', toast: 'Invalid email address.' }),
  loginPassword: (v) => (v ? null : { message: 'Enter your password.', toast: 'Enter your password.' }),
  username: (v) => (USERNAME_RE.test(v.trim()) ? null : { message: 'Use 3 to 20 characters: letters, numbers and underscores.', toast: 'Invalid username.' }),
  newPassword: (v) => (v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) ? null : { message: 'Use at least 8 characters, including a letter and a number.', toast: 'Password is too weak.' }),
  confirm: (v, all) => (v && v === all.password ? null : { message: 'Passwords do not match.', toast: 'Passwords do not match.' }),
  avatar: (v) => (v ? null : { message: 'Pick an avatar.', toast: 'Pick an avatar.' }),
  terms: (v) => (v ? null : { message: 'Agree to the terms to create an account.', toast: 'Please agree to the terms to continue.' }),
};

function run(rules, values) {
  const errors = {};
  let toast = null;
  for (const [field, check] of Object.entries(rules)) {
    const res = check(values[field], values);
    if (res) { errors[field] = res.message; toast = toast || res.toast; }
  }
  return { errors, toast };
}

export const validateLogin = (v) => run({ email: checks.email, password: checks.loginPassword }, v);
export const validateForgot = (v) => run({ email: checks.email }, v);
export const validateSignup = (v) =>
  run({ username: checks.username, email: checks.email, password: checks.newPassword, confirm: checks.confirm, avatar: checks.avatar, terms: checks.terms }, v);

// 0 to 4, for the strength meter only. Server-side rules remain the authority.
export function passwordStrength(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || (/[a-z]/.test(pw) && /[A-Z]/.test(pw))) s++;
  return Math.min(4, s);
}
