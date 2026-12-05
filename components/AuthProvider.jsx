"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { fetchCurrentUser, logoutApi } from "@/lib/authApi";

const AuthContext = createContext({
  user: null,
  isAuthLoading: true,
  setUser: () => {},
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const runFetchUser = useCallback(
    (signal) =>
      fetchCurrentUser({ signal }).then(
        (data) => {
          setUser(data.user ?? null);
          setIsAuthLoading(false);
        },
        (error) => {
          if (error.name === "AbortError") return;
          setUser(null);
          setIsAuthLoading(false);
        },
      ),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    runFetchUser(controller.signal);
    return () => controller.abort();
  }, [runFetchUser]);

  const logout = useCallback(async () => {
    await logoutApi();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthLoading, setUser, refreshUser: runFetchUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
