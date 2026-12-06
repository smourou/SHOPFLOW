import api from './api';

export interface AuthUser {
  userId: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'SELLER' | 'CUSTOMER';
}

export const login = async (email: string, password: string): Promise<AuthUser> => {
  const { data } = await api.post('/api/auth/login', { email, password });
  const auth = data.data;
  localStorage.setItem('accessToken', auth.accessToken);
  localStorage.setItem('refreshToken', auth.refreshToken);
  localStorage.setItem('user', JSON.stringify(auth));
  return auth;
};

export const register = async (payload: object): Promise<AuthUser> => {
  const { data } = await api.post('/api/auth/register', payload);
  const auth = data.data;
  localStorage.setItem('accessToken', auth.accessToken);
  localStorage.setItem('refreshToken', auth.refreshToken);
  localStorage.setItem('user', JSON.stringify(auth));
  return auth;
};

export const logout = async () => {
  try { await api.post('/api/auth/logout'); } catch {}
  localStorage.clear();
};

export const getStoredUser = (): AuthUser | null => {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
};
