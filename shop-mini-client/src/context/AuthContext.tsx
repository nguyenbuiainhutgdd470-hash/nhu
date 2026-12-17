import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

import * as authService from "../services/authService";
import { TOKEN_KEY } from "../services/api";
import type { User } from "../types/auth";

export type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (
    fullName: string,
    email: string,
    password: string,
  ) => Promise<User>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return;
    }

    authService
      .getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (token: string, nextUser: User) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(nextUser);
    return nextUser;
  };

  const value: AuthContextValue = {
    user,
    loading,
    login: async (email, password) => {
      const result = await authService.login(email, password);
      return saveSession(result.token, result.user);
    },
    register: async (fullName, email, password) => {
      const result = await authService.register(fullName, email, password);
      return saveSession(result.token, result.user);
    },
    logout: () => {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    },
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
