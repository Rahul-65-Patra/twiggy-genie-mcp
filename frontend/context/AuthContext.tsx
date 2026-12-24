
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";

import { api, ApiError } from "@/lib/api";

import {
  ENDPOINTS,
  getProfile,
} from "@/lib/commerce";

import type { User } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<void>;

  signup: (
    data: Record<string, unknown>
  ) => Promise<void>;

  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext =
  createContext<AuthContextType | null>(null);

const TOKEN_KEY = "twiggy_access_token";

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [user, setUser] =
    useState<User | null>(null);

  const [token, setToken] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {

    let active = true;

    async function initialize() {

      try {
        const saved =
          sessionStorage.getItem(TOKEN_KEY);

        if (!saved) return;

        const profile = await getProfile(saved);

        if (active) {
          setToken(saved);
          setUser(profile);
        }

      } catch {
        if (active) logout();

      } finally {
        if (active) setLoading(false);
      }
    }

    void initialize();

    return () => {
      active = false;
    };

  }, [logout]);

  async function establishSession(result: any) {

    const accessToken =
      result.token ?? result.accessToken;

    if (typeof accessToken !== "string") {
      throw new Error("Authentication token missing");
    }

    const profile = await getProfile(accessToken);

    sessionStorage.setItem(
      TOKEN_KEY,
      accessToken
    );

    setToken(accessToken);
    setUser(profile);
  }

  async function login(
    email: string,
    password: string
  ) {

    const result = await api(
      ENDPOINTS.login,
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );

    await establishSession(result);
  }

  async function signup(
    data: Record<string, unknown>
  ) {

    const result = await api<any>(
      ENDPOINTS.signup,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );

    if (result.token || result.accessToken) {
      await establishSession(result);
    } else {
      await login(
        String(data.email),
        String(data.password)
      );
    }
  }

  async function refreshProfile() {

    if (!token) return;

    try {
      setUser(await getProfile(token));

    } catch (error) {

      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        logout();
      }

      throw error;
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth requires AuthProvider"
    );
  }

  return context;
}
