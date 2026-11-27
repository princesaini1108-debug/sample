import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const login = async (identifier, password, remember) => {
    const { data } = await api.post('/auth/login', { identifier, password, remember });
    setUser(data.user);
    return data.user;
  };
  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    setUser(data.user);
    return data.user;
  };
  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    setUser(null);
  };

  const isLiked = useCallback((id) => !!user?.likedSongs?.includes(id), [user]);
  const toggleLike = async (id) => {
    if (!user) return false;
    const liked = isLiked(id);
    setUser((u) => ({ ...u, likedSongs: liked ? u.likedSongs.filter((x) => x !== id) : [...u.likedSongs, id] }));
    try {
      await (liked ? api.delete(`/songs/${id}/like`) : api.post(`/songs/${id}/like`));
    } catch {
      setUser((u) => ({ ...u, likedSongs: liked ? [...u.likedSongs, id] : u.likedSongs.filter((x) => x !== id) }));
    }
    return true;
  };

  const dashboardFor = (u) => (u?.role === 'superadmin' ? '/superadmin' : u?.role === 'admin' ? '/admin' : '/home');

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, isLiked, toggleLike, dashboardFor }}>
      {children}
    </AuthContext.Provider>
  );
}
