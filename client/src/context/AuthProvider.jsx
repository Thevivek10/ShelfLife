import { useCallback, useEffect, useMemo, useState } from 'react';
import { SESSION_ENDED, clearToken, getErrorMessage, getToken, saveToken } from '../api/client';
import { authApi } from '../api/endpoints';
import { AuthContext } from './AuthContext';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(getToken()));
  const [checkError, setCheckError] = useState('');

  // After a page refresh, ask the API who the saved token belongs to
  useEffect(() => {
    if (!getToken()) return;
    authApi
      .me()
      .then((data) => setUser(data.user))
      .catch((error) => {
        if (error.response?.status !== 401) setCheckError(getErrorMessage(error));
      })
      .finally(() => setChecking(false));
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener(SESSION_ENDED, logout);
    return () => window.removeEventListener(SESSION_ENDED, logout);
  }, [logout]);

  const value = useMemo(() => {
    const startSession = (data) => {
      saveToken(data.token);
      setCheckError('');
      setUser(data.user);
    };
    return {
      user,
      checking,
      checkError,
      logout,
      login: (details) => authApi.login(details).then(startSession),
      register: (details) => authApi.register(details).then(startSession),
    };
  }, [user, checking, checkError, logout]);

  return <AuthContext value={value}>{children}</AuthContext>;
}
