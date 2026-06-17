import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import type { LoginFormValues, SignupFormValues } from "../schemas/forms";
import type { Role, User } from "../types/api";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (values: LoginFormValues) => Promise<User>;
  signup: (values: SignupFormValues) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function homeForRole(role: Role) {
  if (role === "ADMIN") return "/admin";
  if (role === "OWNER") return "/owner";
  return "/stores";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: api.me,
    retry: false
  });

  const loginMutation = useMutation({
    mutationFn: api.login,
    onSuccess: (data) => queryClient.setQueryData(["me"], data)
  });

  const signupMutation = useMutation({
    mutationFn: api.signup,
    onSuccess: (data) => queryClient.setQueryData(["me"], data)
  });

  const logoutMutation = useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      queryClient.clear();
    }
  });

  const login = useCallback(
    async (values: LoginFormValues) => (await loginMutation.mutateAsync(values)).user,
    [loginMutation]
  );

  const signup = useCallback(
    async (values: SignupFormValues) => (await signupMutation.mutateAsync(values)).user,
    [signupMutation]
  );

  const logout = useCallback(async () => {
    await logoutMutation.mutateAsync();
  }, [logoutMutation]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: meQuery.data?.user ?? null,
      isLoading: meQuery.isLoading,
      login,
      signup,
      logout
    }),
    [meQuery.data?.user, meQuery.isLoading, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
