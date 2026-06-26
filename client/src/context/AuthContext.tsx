import { createContext, useContext, useMemo, useState } from "react";
import { api } from "../api/client";

type User = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
};

type AuthContextValue = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readUser() {
  const raw = localStorage.getItem("eka_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(readUser);
  const [token, setToken] = useState<string | null>(localStorage.getItem("eka_token"));

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      login: async (email, password, remember) => {
        const response = await api.post("/auth/login", { email, password });
        const nextUser = response.data.user as User;
        const nextToken = response.data.token as string;

        localStorage.setItem("eka_token", nextToken);
        localStorage.setItem("eka_user", JSON.stringify(nextUser));
        if (remember) localStorage.setItem("eka_remember", "true");
        setUser(nextUser);
        setToken(nextToken);
      },
      register: async (name, email, password) => {
        const response = await api.post("/auth/register", { name, email, password });
        const nextUser = response.data.user as User;
        const nextToken = response.data.token as string;

        localStorage.setItem("eka_token", nextToken);
        localStorage.setItem("eka_user", JSON.stringify(nextUser));
        setUser(nextUser);
        setToken(nextToken);
      },
      logout: async () => {
        await api.post("/auth/logout").catch(() => undefined);
        localStorage.removeItem("eka_token");
        localStorage.removeItem("eka_user");
        setUser(null);
        setToken(null);
      }
    }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
