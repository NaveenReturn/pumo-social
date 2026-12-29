import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AuthUser } from '../types';
import { API_BASE, apiRequest, getAccessToken, getRefreshToken, setAuthTokens } from '../services/api';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  health: { ok: boolean; mysql: boolean; redis: boolean; redisEnabled: boolean } | null;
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
  const [health, setHealth] = useState<{
    ok: boolean;
    mysql: boolean;
    redis: boolean;
    redisEnabled: boolean;
  } | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      const data = await res.json();
      setHealth({
        ok: Boolean(data.success),
        mysql: Boolean(data.services?.mysql?.ok),
        redis: Boolean(data.services?.redis?.ok),
        redisEnabled: data.services?.redis?.enabled !== false,
      });
    } catch {
      setHealth({ ok: false, mysql: false, redis: false, redisEnabled: true });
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
          setUser(null);
        }
      } catch {
        setAuthTokens(null, null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [checkHealth]);

  return (
    <AuthContext.Provider value={{ user, loading, health, login, register, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
