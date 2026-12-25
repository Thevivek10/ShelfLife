import { NavLink, Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { ErrorMessage, Loading } from './Feedback';

export default function Layout() {
  const { user, checking, checkError, logout } = useAuth();

  if (checking || checkError) {
    return (
      <main className="page">
        {checking ? (
          <Loading>Signing you in…</Loading>
        ) : (
          <ErrorMessage onRetry={() => window.location.reload()}>{checkError}</ErrorMessage>
        )}
      </main>
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <header className="topbar">
        <span className="brand">ShelfLife</span>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/products">Products</NavLink>
          <NavLink to="/history">History</NavLink>
        </nav>
        <div className="account">
          <span>{user.name}</span>
          <button type="button" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
