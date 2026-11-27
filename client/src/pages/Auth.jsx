import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { errMsg, errFields } from '../api';

function PasswordInput({ value, onChange, id, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} placeholder={placeholder} required />
      <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
    </div>
  );
}

const strength = (p) => {
  let s = 0;
  if (p.length >= 8) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
};

export function Login() {
  const { login, dashboardFor } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ identifier: '', password: '', remember: false });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const u = await login(f.identifier, f.password, f.remember);
      nav(loc.state?.from && u.role === 'user' ? loc.state.from : dashboardFor(u), { replace: true });
    } catch (e2) { setErr(errMsg(e2)); } finally { setBusy(false); }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit} noValidate>
        <Logo />
        <h1>Log in to BeatBox</h1>
        {err && <div className="error-box" role="alert">{err}</div>}
        <label htmlFor="identifier">Email or username</label>
        <input id="identifier" value={f.identifier} onChange={(e) => setF({ ...f, identifier: e.target.value })} autoComplete="username" required />
        <label htmlFor="password">Password</label>
        <PasswordInput id="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" />
        <div className="row between">
          <label className="check"><input type="checkbox" checked={f.remember} onChange={(e) => setF({ ...f, remember: e.target.checked })} /> Remember me</label>
          <Link to="/forgot-password" className="small">Forgot password?</Link>
        </div>
        <button className="btn btn-green btn-lg" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="muted center">New to BeatBox? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
}

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', username: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const validate = () => {
    const x = {};
    if (f.name.trim().length < 2) x.name = 'Enter your full name';
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(f.username)) x.username = 'Use 3-20 letters, numbers or underscores';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email address';
    if (strength(f.password) < 4) x.password = 'Use 8+ characters with upper and lower case, a number and a symbol';
    if (f.password !== f.confirmPassword) x.confirmPassword = 'Passwords do not match';
    return x;
  };

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    const x = validate(); setErrors(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try { await register(f); nav('/home', { replace: true }); }
    catch (e2) { setErrors(errFields(e2)); setErr(errMsg(e2)); } finally { setBusy(false); }
  };

  const s = strength(f.password);
  const field = (k, label, props = {}) => (
    <>
      <label htmlFor={k}>{label}</label>
      <input id={k} value={f[k]} onChange={set(k)} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <span className="field-err">{errors[k]}</span>}
    </>
  );

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit} noValidate>
        <Logo />
        <h1>Create your account</h1>
        {err && !Object.keys(errors).length && <div className="error-box" role="alert">{err}</div>}
        {field('name', 'Full name', { autoComplete: 'name' })}
        {field('username', 'Username', { autoComplete: 'username' })}
        {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
        <label htmlFor="password">Password</label>
        <PasswordInput id="password" value={f.password} onChange={set('password')} autoComplete="new-password" />
        <div className="meter" aria-hidden="true"><i className={`s${s}`} style={{ width: `${s * 25}%` }} /></div>
        {errors.password && <span className="field-err">{errors.password}</span>}
        <label htmlFor="confirmPassword">Confirm password</label>
        <PasswordInput id="confirmPassword" value={f.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" />
        {errors.confirmPassword && <span className="field-err">{errors.confirmPassword}</span>}
        <button className="btn btn-green btn-lg" disabled={busy}>{busy ? 'Creating account…' : 'Register'}</button>
        <p className="muted center">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}

export function ForgotPassword() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Logo />
        <h1>Forgot your password?</h1>
        <p className="muted">Password reset by email is not set up in this version of BeatBox. Ask a BeatBox super admin to help you recover your account.</p>
        <Link to="/login" className="btn btn-green">Back to log in</Link>
      </div>
    </div>
  );
}
