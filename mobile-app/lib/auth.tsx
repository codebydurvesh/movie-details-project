import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { apiFetch, setAuthToken, getAuthToken, API_URL } from '@/lib/api';

export interface AuthUser {
  id: string;
  userName: string;
  displayName: string;
  bio?: string;
}

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (userName: string, password: string) => Promise<AuthUser>;
  signUp: (userName: string, password: string, confirmPassword: string, displayName: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

function parseCookieValue(cookieHeader: string, name: string): string | null {
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const tryRestoreSession = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const data = await apiFetch('/api/v1/user/info');
      if (data && typeof data === 'object' && 'userName' in data) {
        const u = data as Record<string, unknown>;
        setUser({
          id: String(u.id ?? u._id ?? ''),
          userName: String(u.userName ?? ''),
          displayName: String(u.displayName ?? ''),
          bio: typeof u.bio === 'string' ? u.bio : '',
        });
      }
    } catch {
      setAuthToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    tryRestoreSession();
  }, [tryRestoreSession]);

  const signIn = useCallback(async (userName: string, password: string): Promise<AuthUser> => {
    const res = await fetch(`${API_URL}/api/v1/user/signin`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userName, password }),
    });

    const text = await res.text();
    let data: Record<string, unknown> | null = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }

    if (!res.ok) {
      const msg = data && typeof data === 'object' && 'message' in data
        ? String(data.message)
        : 'Sign in failed';
      throw new Error(msg);
    }

    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      const accessToken = parseCookieValue(setCookie, 'accessToken');
      if (accessToken) {
        setAuthToken(accessToken);
      }
    }

    if (!data || typeof data !== 'object') {
      throw new Error('Invalid response from server');
    }

    const u: AuthUser = {
      id: String(data.id ?? data._id ?? ''),
      userName: String(data.userName ?? ''),
      displayName: String(data.displayName ?? ''),
      bio: typeof data.bio === 'string' ? data.bio : '',
    };
    setUser(u);
    return u;
  }, []);

  const signUp = useCallback(async (
    userName: string,
    password: string,
    confirmPassword: string,
    displayName: string,
  ): Promise<AuthUser> => {
    await apiFetch('/api/v1/user/signup', {
      method: 'POST',
      body: JSON.stringify({ userName, password, confirmPassword, displayName }),
    });

    return signIn(userName, password);
  }, [signIn]);

  const signOut = useCallback(async () => {
    try {
      await apiFetch('/api/v1/user/signout', { method: 'POST' });
    } catch {
      // proceed even if the server call fails
    }
    setAuthToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<Record<string, unknown>>('/api/v1/user/info');
      if (data && typeof data === 'object') {
        setUser(prev => prev ? {
          ...prev,
          displayName: String(data.displayName ?? prev.displayName),
          bio: typeof data.bio === 'string' ? data.bio : prev.bio,
          userName: String(data.userName ?? prev.userName),
        } : prev);
      }
    } catch {
      // silently fail — the user stays with cached data
    }
  }, []);

  const value = useMemo<AuthState>(() => ({
    user,
    isLoading,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    refreshUser,
  }), [user, isLoading, signIn, signUp, signOut, refreshUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
