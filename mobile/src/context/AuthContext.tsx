import * as SecureStore from "expo-secure-store";
import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client";
import { User } from "../types/models";

interface RegisterPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  registerCustomer: (data: RegisterPayload) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const stored = await SecureStore.getItemAsync("auth_user");
        if (stored) setUser(JSON.parse(stored));
      } finally {
        setLoading(false);
      }
    };
    loadSession();
  }, []);

  const signIn = async (email: string, password: string) => {
    const res = await api.post<{ message: string; user: User; token: string }>(
      "/auth/login",
      {
        email,
        password,
      },
    );
    await SecureStore.setItemAsync("auth_token", res.data.token);
    await SecureStore.setItemAsync("auth_user", JSON.stringify(res.data.user));
    setUser(res.data.user);
  };

  const registerCustomer = async (data: RegisterPayload) => {
    await api.post("/auth/register", data);
    await signIn(data.email, data.password);
  };

  const signOut = async () => {
    await SecureStore.deleteItemAsync("auth_token");
    await SecureStore.deleteItemAsync("auth_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signIn, registerCustomer, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
