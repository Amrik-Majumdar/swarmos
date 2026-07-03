import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { config } from '@/config';

type AuthContextValue = {
  token: string;
  setToken: (token: string) => void;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(config.initialToken);
  const value = useMemo(
    () => ({
      token,
      setToken,
      isAuthenticated: token.length > 0,
    }),
    [token],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
