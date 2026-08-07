import { useContext } from "react";
import { MESSAGES } from "@/shared/constants/messages";
import { AuthContext, type AuthContextValue } from "./auth-context";

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(MESSAGES.AUTH_CONTEXT_ERROR);
  }
  return context;
}
