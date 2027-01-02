import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

function readSessionUser() {
  try {
    const token = getStoredToken();
    const raw = window.sessionStorage?.getItem('tark_user');
    if (!token || !raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => readSessionUser());
  const [loading, setLoading] = useState(false);

  // Clear any legacy localStorage auth keys on startup
  useEffect(() => {
    try {
      window.localStorage?.removeItem('tark_token');
      window.localStorage?.removeItem('tark_user');
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const login = async (email, password, expectedRole) => {
    setLoading(true);
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, expectedRole }),
      });
      setStoredToken(res.token);
      try {
        window.sessionStorage?.setItem('tark_user', JSON.stringify(res.user));
      } catch {
        // Ignore storage access errors
      }
      setUser(res.user);
      return res.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setStoredToken(null);
    try {
      window.sessionStorage?.removeItem('tark_user');
      window.sessionStorage?.removeItem('tark_admin_tab');
    } catch {
      // Ignore storage access errors
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
