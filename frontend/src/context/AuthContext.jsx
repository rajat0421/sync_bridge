import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('sb_token');
    if (!token) { setLoading(false); return; }

    api.get('/auth/me')
      .then(res => {
        setUser(res.data.data.user);
        setTenants(res.data.data.tenants || []);
      })
      .catch(() => localStorage.removeItem('sb_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user, tenants } = res.data.data;
    localStorage.setItem('sb_token', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(user);
    setTenants(tenants || []);
    return { user, tenants: tenants || [] };
  };

  const register = async (data) => {
    const res = await api.post('/auth/register', data);
    const { token, user } = res.data.data;
    localStorage.setItem('sb_token', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(user);
    setTenants([]);
    return user;
  };

  const logout = () => {
    localStorage.removeItem('sb_token');
    localStorage.removeItem('sb_customer');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    setTenants([]);
  };

  const refreshTenants = async () => {
    try {
      const res = await api.get('/auth/my-tenants');
      setTenants(res.data.data || []);
      return res.data.data || [];
    } catch { return []; }
  };

  return (
    <AuthContext.Provider value={{ user, tenants, loading, login, register, logout, refreshTenants }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
