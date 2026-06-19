import { createContext, useEffect, useMemo, useState } from "react";
import { login, LoginInput, me, register, RegisterInput } from "../api/auth";
import {
  clearAuthSession,
  getStoredUser,
  getToken,
  setAuthSession,
  setStoredUser
} from "../lib/storage";
import { getApiErrorMessage } from "../lib/apiError";
import { User } from "../types/api";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isInitializing: boolean;
  login: (payload: LoginInput) => Promise<void>;
  register: (payload: RegisterInput) => Promise<void>;
  logout: () => void;
  refreshCurrentUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(getStoredUser());
  const [token, setToken] = useState<string | null>(getToken());
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      if (!getToken()) {
        setIsInitializing(false);
        return;
      }

      try {
        const currentUser = await me();
        setUser(currentUser);
        setStoredUser(currentUser);
      } catch {
        clearAuthSession();
        setUser(null);
        setToken(null);
      } finally {
        setIsInitializing(false);
      }
    }

    void bootstrap();
  }, []);

  async function handleLogin(payload: LoginInput) {
    try {
      const result = await login(payload);
      setAuthSession(result.token, result.user);
      setUser(result.user);
      setToken(result.token);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Login failed"));
    }
  }

  async function handleRegister(payload: RegisterInput) {
    try {
      const result = await register(payload);
      setAuthSession(result.token, result.user);
      setUser(result.user);
      setToken(result.token);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, "Registration failed"));
    }
  }

  function logout() {
    clearAuthSession();
    setUser(null);
    setToken(null);
  }

  async function refreshCurrentUser() {
    const currentUser = await me();
    setUser(currentUser);
    setStoredUser(currentUser);
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isInitializing,
      login: handleLogin,
      register: handleRegister,
      logout,
      refreshCurrentUser
    }),
    [isInitializing, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
