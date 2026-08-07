import { createContext } from "react";
import type { LoginInput, RegisterInput, User } from "@/shared/types/api";

export interface AuthContextValue {
  user: User | null;
  isInitializing: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
