import { useState } from 'react';
import { useAuth } from '../hooks/AuthContext.jsx';
import { BrandLockup, CheckIcon } from './icons.jsx';

const POINTS = [
  'Track every application in one pipeline',
  'See live counts for each stage',
  'Never miss a follow-up again',
];

export default function AuthForm() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setErrors({});
    setFormError('');
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const local = {};
    if (isRegister && form.name.trim().length < 2) local.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) local.email = 'Please enter a valid email';
    if (isRegister && form.password.length < 8) local.password = 'Password must be at least 8 characters';
    if (!isRegister && !form.password) local.password = 'Password is required';
    setErrors(local);
    if (Object.keys(local).length) return;

    setSubmitting(true);
    setFormError('');
    try {
      await (isRegister ? register(form) : login({ email: form.email, password: form.password }));
    } catch (e) {
      setErrors(e.details || {});
      setFormError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (k, label, type = 'text') => (
    <label className={errors[k] ? 'invalid' : ''}>
      {label}
      <input type={type} value={form[k]} onChange={set(k)}
             autoComplete={k === 'password' ? (isRegister ? 'new-password' : 'current-password') : k} />
      {errors[k] && <small>{errors[k]}</small>}
    </label>
  );

  return (
    <main className="auth-wrap">
      <div className="auth-split">
        <aside className="auth-pitch">
          <div className="pitch-brand"><BrandLockup size={36} /></div>
          <h2>Organize your job search from application to offer.</h2>
          <ul className="pitch-list">
            {POINTS.map((p) => (
              <li key={p}><span className="pitch-check"><CheckIcon /></span>{p}</li>
            ))}
          </ul>
        </aside>

        <div className="auth">
          <div className="brand-lockup mobile-only">
            <BrandLockup size={32} />
          </div>
          <form className="card" onSubmit={submit} noValidate>
            <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
            <p className="muted" style={{ marginBottom: 16 }}>
              {isRegister ? 'Start tracking applications in under a minute.' : 'Log in to view your pipeline.'}
            </p>
            {formError && !Object.keys(errors).length && <p className="error" role="alert">{formError}</p>}
            {isRegister && field('name', 'Name')}
            {field('email', 'Email', 'email')}
            {field('password', 'Password', 'password')}
            <div className="actions">
              <button type="submit" disabled={submitting} style={{ flex: 1 }}>
                {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
              </button>
            </div>
            <p className="muted center" style={{ marginTop: 12 }}>
              <button type="button" className="ghost" onClick={switchMode}>
                {isRegister ? 'Have an account? Log in' : 'New here? Create an account'}
              </button>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
