import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as authApi from "@/api/auth";
import { getStoredUser, setStoredUser, setToken } from "@/api/client";
import type { Role, UserOut } from "@/api/types";

interface AuthContextValue {
  user: UserOut | null;
  /** true while we verify a stored token against /auth/me */
  loading: boolean;
  login: (email: string, password: string) => Promise<UserOut>;
  logout: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserOut | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // On boot: restore the session from localStorage and revalidate against the API.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = getStoredUser();
      if (stored && stored.email) {
        setUser(stored as unknown as UserOut);
        try {
          const me = await authApi.getMe();
          if (!cancelled) {
            setUser(me);
            setStoredUser(me);
          }
        } catch {
          // Interceptor already cleared storage and redirects on 401.
          if (!cancelled) setUser(null);
        }
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    setToken(res.access_token);
    setStoredUser(res.user);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Token may already be expired; local cleanup still happens.
    }
    setToken(null);
    setStoredUser(null);
    setUser(null);
  }, []);

  const hasRole = useCallback(
    (...roles: Role[]) => (user ? roles.includes(user.role) : false),
    [user]
  );

  const value = useMemo(
    () => ({ user, loading, login, logout, hasRole }),
    [user, loading, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
