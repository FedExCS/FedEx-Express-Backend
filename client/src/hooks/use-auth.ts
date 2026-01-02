import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useAuth } from "@/lib/auth";
import type { User } from "@shared/schema";
import { z } from "zod";

export function useUser() {
  const { user } = useAuth();
  return { data: user, isLoading: false };
}

export function useLogin() {
  const { login } = useAuth();
  return useMutation({
    mutationFn: async (credentials: any) => {
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Invalid credentials");
      }
      const data = await res.json();
      login(data.token, data.user);
      return data.user;
    },
  });
}

export function useRegister() {
  const { login } = useAuth();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.auth.register.path, {
        method: api.auth.register.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Registration failed");
      }
      const result = await res.json();
      login(result.token, result.user);
      return result.user;
    },
  });
}

export function useLogout() {
  const { logout } = useAuth();
  return useMutation({
    mutationFn: async () => {
      logout();
    },
  });
}
