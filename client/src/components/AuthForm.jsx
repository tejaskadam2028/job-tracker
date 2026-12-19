import { useState } from 'react';
import { useAuth } from '../hooks/AuthContext.jsx';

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
    <main className="container auth">
      <h1>Job Application Tracker</h1>
      <form className="card" onSubmit={submit} noValidate>
        <h2>{isRegister ? 'Create account' : 'Log in'}</h2>
        {formError && !Object.keys(errors).length && <p className="error" role="alert">{formError}</p>}
        {isRegister && field('name', 'Name')}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', 'password')}
        <div className="actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
          </button>
          <button type="button" className="ghost" onClick={switchMode}>
            {isRegister ? 'Have an account? Log in' : 'New here? Register'}
          </button>
        </div>
      </form>
    </main>
  );
}
