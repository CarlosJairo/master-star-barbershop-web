import type { Role } from "@/shared/types/api";

export const ROLES = {
  USER: "USER",
  ADMIN: "ADMIN",
  EMPLOYEE: "EMPLOYEE",
} as const satisfies Record<string, Role>;

export const ROLE_LABELS: Record<Role, string> = {
  [ROLES.USER]: "Cliente",
  [ROLES.ADMIN]: "Administrador",
  [ROLES.EMPLOYEE]: "Empleado",
};
