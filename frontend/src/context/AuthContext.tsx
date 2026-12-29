import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AuthUser } from '../types';
<<<<<<< HEAD
import { API_BASE, apiRequest, getAccessToken, getRefreshToken, setAuthTokens } from '../services/api';
=======
import { apiRequest, getAccessToken, getRefreshToken, setAuthTokens } from '../services/api';

export const DEMO_ACCOUNTS = [
  { label: 'Super Admin', role: 'SUPER_ADMIN', email: 'admin@agency.local', password: 'ChangeMe123!' },
  { label: 'Manager (Arjun)', role: 'SOCIAL_MEDIA_MANAGER', email: 'arjun@agency.local', password: 'Demo1234!' },
  { label: 'Creator (Divya)', role: 'CONTENT_CREATOR', email: 'divya@agency.local', password: 'Demo1234!' },
  { label: 'Client (FreshBrew)', role: 'CLIENT', email: 'client@freshbrew.demo', password: 'Demo1234!' },
] as const;
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
<<<<<<< HEAD
  health: { ok: boolean; mysql: boolean; redis: boolean; redisEnabled: boolean } | null;
=======
  health: { ok: boolean; mysql: boolean; redis: boolean } | null;
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  can: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
<<<<<<< HEAD
  const [health, setHealth] = useState<{
    ok: boolean;
    mysql: boolean;
    redis: boolean;
    redisEnabled: boolean;
  } | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
=======
  const [health, setHealth] = useState<{ ok: boolean; mysql: boolean; redis: boolean } | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050/api/v1'}/health`
      );
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      const data = await res.json();
      setHealth({
        ok: Boolean(data.success),
        mysql: Boolean(data.services?.mysql?.ok),
        redis: Boolean(data.services?.redis?.ok),
<<<<<<< HEAD
        redisEnabled: data.services?.redis?.enabled !== false,
      });
    } catch {
      setHealth({ ok: false, mysql: false, redis: false, redisEnabled: true });
=======
      });
    } catch {
      setHealth({ ok: false, mysql: false, redis: false });
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<{
      user: AuthUser;
      accessToken: string;
      refreshToken: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthTokens(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user);
  }, []);

  const register = useCallback(
    async (data: { firstName: string; lastName: string; email: string; password: string }) => {
      const res = await apiRequest<{
        user: AuthUser;
        accessToken: string;
        refreshToken: string;
      }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setAuthTokens(res.data.accessToken, res.data.refreshToken);
      const me = await apiRequest<AuthUser>('/auth/me');
      setUser(me.data);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: getRefreshToken() }),
      });
    } catch {
      // Ignore logout API errors
    }
    setAuthTokens(null, null);
    setUser(null);
  }, []);

  const can = useCallback(
    (permission: string) => {
      if (!user) return false;
      if (user.role === 'SUPER_ADMIN') return true;
      return user.permissions?.includes(permission) ?? false;
    },
    [user]
  );

  useEffect(() => {
    (async () => {
      await checkHealth();
      try {
        if (getAccessToken()) {
          const me = await apiRequest<AuthUser>('/auth/me');
          setUser(me.data);
        } else {
<<<<<<< HEAD
          setUser(null);
        }
      } catch {
        setAuthTokens(null, null);
        setUser(null);
=======
          // Auto-login to Demo Super Admin so user immediately sees live SaaS dashboard
          await login(DEMO_ACCOUNTS[0].email, DEMO_ACCOUNTS[0].password);
        }
      } catch {
        setAuthTokens(null, null);
        try {
          await login(DEMO_ACCOUNTS[0].email, DEMO_ACCOUNTS[0].password);
        } catch {
          setUser(null);
        }
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
      } finally {
        setLoading(false);
      }
    })();
<<<<<<< HEAD
  }, [checkHealth]);
=======
  }, [checkHealth, login]);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a

  return (
    <AuthContext.Provider value={{ user, loading, health, login, register, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}

<<<<<<< HEAD
// eslint-disable-next-line react-refresh/only-export-components
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
