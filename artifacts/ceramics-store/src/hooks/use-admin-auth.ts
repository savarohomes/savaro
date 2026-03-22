import { useState, useContext, createContext, type ReactNode, useCallback } from "react";
import { createElement } from "react";

type AdminAuthState = {
  token: string | null;
  username: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
};

const AdminAuthContext = createContext<AdminAuthState>({
  token: null, username: null,
  login: async () => false,
  logout: () => {},
});

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("savaro-admin-token"));
  const [username, setUsername] = useState<string | null>(() => localStorage.getItem("savaro-admin-user"));

  const login = async (user: string, pass: string) => {
    const res = await fetch(`${BASE}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: user, password: pass }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setToken(data.token);
    setUsername(data.username);
    localStorage.setItem("savaro-admin-token", data.token);
    localStorage.setItem("savaro-admin-user", data.username);
    return true;
  };

  const logout = useCallback(() => {
    setToken(null);
    setUsername(null);
    localStorage.removeItem("savaro-admin-token");
    localStorage.removeItem("savaro-admin-user");
  }, []);

  return createElement(AdminAuthContext.Provider, { value: { token, username, login, logout } }, children);
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}

export function adminFetch(token: string, path: string, options: RequestInit = {}) {
  const isFormData = options.body instanceof FormData;
  return fetch(`${BASE}/api${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });
}

export function useAdminFetch() {
  const { token, logout } = useAdminAuth();
  return useCallback(async (path: string, options: RequestInit = {}) => {
    if (!token) throw new Error("No token");
    const res = await adminFetch(token, path, options);
    if (res.status === 401) {
      logout();
      throw new Error("Unauthorized");
    }
    return res;
  }, [token, logout]);
}
