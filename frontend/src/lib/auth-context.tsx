'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from './api';
import { AuthUser } from './types';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  isStaff: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    address?: string;
  }) => Promise<AuthUser>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STAFF_ROLES = new Set(['ADMIN', 'MANAGER', 'SUPPORT', 'WAREHOUSE']);

/** Keep only the fields the session actually needs, so we don't cache API extras. */
function toAuthUser(me: AuthUser): AuthUser {
  return {
    id: me.id,
    name: me.name,
    email: me.email,
    role: me.role,
    phone: me.phone,
    city: me.city,
    address: me.address,
    storeCreditPkr: me.storeCreditPkr,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const savedToken = localStorage.getItem('solevibe_token');
    const savedUser = localStorage.getItem('solevibe_user');
    if (!savedToken || !savedUser) {
      setLoading(false);
      return;
    }

    setToken(savedToken);
    try {
      setUser(JSON.parse(savedUser));
    } catch {
      localStorage.removeItem('solevibe_user');
    }

    // Revalidate the cached profile so server-side changes (name, role,
    // store credit, etc.) are reflected without requiring a fresh login.
    apiFetch<AuthUser>('/auth/me', { token: savedToken })
      .then((me) => {
        if (cancelled) return;
        const nextUser = toAuthUser(me);
        setUser(nextUser);
        localStorage.setItem('solevibe_user', JSON.stringify(nextUser));
      })
      .catch((err) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : '';
        if (/unauthorized|401/i.test(message)) {
          localStorage.removeItem('solevibe_token');
          localStorage.removeItem('solevibe_user');
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const persist = (nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem('solevibe_token', nextToken);
    localStorage.setItem('solevibe_user', JSON.stringify(nextUser));
  };

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ accessToken: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    persist(res.accessToken, res.user);
    return res.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    address?: string;
  }) => {
    const res = await apiFetch<{ accessToken: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    persist(res.accessToken, res.user);
    return res.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('solevibe_token');
    localStorage.removeItem('solevibe_user');
  };

  const refreshMe = async () => {
    if (!token) return;
    try {
      const me = await apiFetch<AuthUser>('/auth/me', { token });
      const nextUser = toAuthUser(me);
      setUser(nextUser);
      localStorage.setItem('solevibe_user', JSON.stringify(nextUser));
    } catch {
      logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isStaff: Boolean(user && STAFF_ROLES.has(user.role)),
        login,
        register,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
