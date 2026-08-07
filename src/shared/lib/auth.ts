import { ROUTES } from "@/shared/constants/routes";
import { ROLES } from "@/shared/constants/roles";
import type { User } from "@/shared/types/api";

export function getDefaultRouteForUser(user: User): string {
  if (user.roles.includes(ROLES.ADMIN)) return ROUTES.ADMIN.HOME;
  if (user.roles.includes(ROLES.EMPLOYEE)) return ROUTES.EMPLOYEE.HOME;
  return ROUTES.CLIENT.HOME;
}

export function hasRole(user: User | null, role: (typeof ROLES)[keyof typeof ROLES]): boolean {
  return user?.roles.includes(role) ?? false;
}
