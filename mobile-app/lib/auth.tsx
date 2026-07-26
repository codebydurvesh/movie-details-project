import * as React from 'react';
import { apiFetch, setAuthToken, getAuthToken } from '@/lib/api';

export interface User {
  _id: string;
  username: string;
  email: string;
  displayName?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (username: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfileAction: (data: { displayName?: string; email?: string }) => Promise<void>;
  updatePasswordAction: (data: { currentPassword: string; newPassword: string }) => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [token, setTokenState] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const existingToken = getAuthToken();
    if (existingToken) {
      setTokenState(existingToken);
      apiFetch<{ success: boolean; data: User }>('/api/v1/user/info')
        .then((res) => {
          setUser(res.data);
        })
        .catch(() => {
          setAuthToken(null);
          setTokenState(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const signIn = React.useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{ success: boolean; data: { token: string; user: User } }>(
      '/api/v1/user/signin',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    );
    setAuthToken(res.data.token);
    setTokenState(res.data.token);
    setUser(res.data.user);
  }, []);

  const signUp = React.useCallback(async (username: string, email: string, password: string) => {
    const res = await apiFetch<{ success: boolean; data: { token: string; user: User } }>(
      '/api/v1/user/signup',
      { method: 'POST', body: JSON.stringify({ username, email, password }) }
    );
    setAuthToken(res.data.token);
    setTokenState(res.data.token);
    setUser(res.data.user);
  }, []);

  const signOut = React.useCallback(async () => {
    try {
      await apiFetch('/api/v1/user/signout', { method: 'POST' });
    } catch {
      // Even if the server call fails, clear local state
    }
    setAuthToken(null);
    setTokenState(null);
    setUser(null);
  }, []);

  const refreshUser = React.useCallback(async () => {
    const res = await apiFetch<{ success: boolean; data: User }>('/api/v1/user/info');
    setUser(res.data);
  }, []);

  const updateProfileAction = React.useCallback(async (data: { displayName?: string; email?: string }) => {
    const res = await apiFetch<{ success: boolean; data: User }>(
      '/api/v1/user/update-profile',
      { method: 'PUT', body: JSON.stringify(data) }
    );
    setUser(res.data);
  }, []);

  const updatePasswordAction = React.useCallback(async (data: { currentPassword: string; newPassword: string }) => {
    await apiFetch('/api/v1/user/update-password', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }, []);

  const value = React.useMemo(
    () => ({
      user,
      token,
      loading,
      signIn,
      signUp,
      signOut,
      refreshUser,
      updateProfileAction,
      updatePasswordAction,
    }),
    [user, token, loading, signIn, signUp, signOut, refreshUser, updateProfileAction, updatePasswordAction]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}