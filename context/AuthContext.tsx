import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { SERVER_URL } from "../constants/server";

type Role = "user" | "admin";

type AuthState = {
  token: string | null;
  email: string | null;
  role:  Role | null;
  loading: boolean;
  login:    (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout:   () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token,   setToken]   = useState<string | null>(null);
  const [email,   setEmail]   = useState<string | null>(null);
  const [role,    setRole]    = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.multiGet(["token", "email", "role"]).then(([t, e, r]) => {
      setToken(t[1]);
      setEmail(e[1]);
      setRole((r[1] as Role) ?? null);
      setLoading(false);
    });
  }, []);

  const saveSession = async (t: string, e: string, r: Role) => {
    await AsyncStorage.multiSet([["token", t], ["email", e], ["role", r]]);
    setToken(t);
    setEmail(e);
    setRole(r);
  };

  const login = async (em: string, pw: string) => {
    const res  = await fetch(`${SERVER_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: em, password: pw }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Đăng nhập thất bại");
    await saveSession(data.token, data.email, data.role ?? "user");
  };

  const register = async (em: string, pw: string) => {
    const res  = await fetch(`${SERVER_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: em, password: pw }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Đăng ký thất bại");
    await saveSession(data.token, data.email, data.role ?? "user");
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(["token", "email", "role"]);
    setToken(null);
    setEmail(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ token, email, role, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải nằm trong AuthProvider");
  return ctx;
}
