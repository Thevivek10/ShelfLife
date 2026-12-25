import { Link, Navigate } from 'react-router';
import Field from '../components/Field';
import { ErrorMessage } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';
import useSubmit from '../hooks/useSubmit';

// Login and register differ only in one field and their wording
export default function AuthPage({ mode }) {
  const auth = useAuth();
  const isRegister = mode === 'register';
  const { onSubmit, busy, error } = useSubmit(isRegister ? auth.register : auth.login);

  if (auth.user) return <Navigate to="/" replace />;

  return (
    <main className="auth">
      <div className="auth-intro">
        <span className="brand">ShelfLife</span>
        <h1>Sell it before it expires.</h1>
        <p>Track every batch in your shop, and always sell the one that expires first.</p>
      </div>
      <form className="card auth-form" onSubmit={onSubmit}>
        <h2>{isRegister ? 'Create your account' : 'Log in'}</h2>
        {isRegister && <Field label="Your name" name="name" autoComplete="name" required />}
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          minLength={isRegister ? 8 : undefined}
          hint={isRegister ? 'At least 8 characters' : undefined}
          required
        />
        <ErrorMessage>{error}</ErrorMessage>
        <button className="button-primary" disabled={busy}>
          {isRegister ? 'Create account' : 'Log in'}
        </button>
        <p className="muted">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </main>
  );
}
