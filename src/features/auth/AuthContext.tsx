import { useCallback, useEffect, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";
import { setSessionExpiredHandler } from "@/shared/lib/apiClient";
import { authStorage } from "@/shared/lib/authStorage";
import type { LoginInput, RegisterInput, User } from "@/shared/types/api";
import { authApi } from "./api";
import { AuthContext, type AuthContextValue } from "./auth-context";

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUserState] = useState<User | null>(() => authStorage.getUser());
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function validateSession(): Promise<void> {
      const token = authStorage.getAccessToken();
      if (!token) {
        setIsInitializing(false);
        return;
      }
      try {
        const currentUser = await authApi.me();
        if (cancelled) return;
        authStorage.setUser(currentUser);
        setUserState(currentUser);
      } catch {
        authStorage.clear();
        if (!cancelled) setUserState(null);
      } finally {
        if (!cancelled) setIsInitializing(false);
      }
    }

    void validateSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => setUserState(null));
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<User> => {
    const session = await authApi.login(input);
    authStorage.setAccessToken(session.accessToken);
    authStorage.setUser(session.user);
    setUserState(session.user);
    return session.user;
  }, []);

  const register = useCallback(
    async (input: RegisterInput): Promise<User> => {
      await authApi.register(input);
      return login({ email: input.email, password: input.password });
    },
    [login],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      authStorage.clear();
      setUserState(null);
    }
  }, []);

  const setUser = useCallback((nextUser: User): void => {
    authStorage.setUser(nextUser);
    setUserState(nextUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isInitializing, login, register, logout, setUser }),
    [user, isInitializing, login, register, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
