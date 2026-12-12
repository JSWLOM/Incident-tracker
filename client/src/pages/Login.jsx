import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import Icon from '../components/Icon.jsx';

export default function Login() {
  const [isNew, setIsNew] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = Object.fromEntries(new FormData(e.target));
      const { token, user } = await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body });
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <h1>{isNew ? 'Create account' : 'Welcome back'}</h1>
        <p className="sub">{isNew ? 'Join your team to manage incidents.' : 'Log in to manage incidents and services.'}</p>

        <form onSubmit={handleSubmit} key={isNew}>
          {isNew && (
            <label>Name
              <span className="field">
                <Icon name="user" />
                <input name="name" required maxLength={60} placeholder="Enter your name" autoComplete="name" />
              </span>
            </label>
          )}
          <label>Email
            <span className="field">
              <Icon name="at" />
              <input name="email" type="email" required placeholder="Enter your email" autoComplete="email" />
            </span>
          </label>
          <label>Password
            <span className="field">
              <Icon name="lock" />
              <input name="password" type={showPassword ? 'text' : 'password'} required minLength={8}
                placeholder="Enter your password" autoComplete={isNew ? 'new-password' : 'current-password'} />
              <button type="button" className="eye" onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}>
                <Icon name={showPassword ? 'eyeOff' : 'eye'} />
              </button>
            </span>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="big" disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Create account' : 'Sign in'}</button>
        </form>

        <p className="switch">
          {isNew ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button type="button" className="plain strong" onClick={() => { setIsNew(!isNew); setError(''); }}>
            {isNew ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  );
}
