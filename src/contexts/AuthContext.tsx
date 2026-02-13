import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserResponseDTO } from '@/types/api';
import { api } from '@/services/api';

interface AuthContextType {
  user: UserResponseDTO | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (login: string, password: string) => Promise<void>;
  register: (name: string, email: string, login: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserResponseDTO | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('auth_token'));
  const [isLoading, setIsLoading] = useState(!!localStorage.getItem('auth_token'));

  useEffect(() => {
    if (token) {
      const userData = localStorage.getItem('auth_user');
      if (userData) {
        try {
          setUser(JSON.parse(userData));
        } catch { /* ignore */ }
      }
      setIsLoading(false);
    }
  }, [token]);

  const login = useCallback(async (loginStr: string, password: string) => {
    const res = await api.login({ login: loginStr, password });
    localStorage.setItem('auth_token', res.token);
    localStorage.setItem('auth_user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
  }, []);

  const register = useCallback(async (name: string, email: string, loginStr: string, password: string) => {
    const res = await api.register({ name, email, login: loginStr, password });
    localStorage.setItem('auth_token', res.token);
    localStorage.setItem('auth_user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
