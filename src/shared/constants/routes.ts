export const ROUTES = {
  LOGIN: "/",
  REGISTER: "/registro",
  CLIENT: {
    HOME: "/inicio",
    BARBERSHOPS: "/peluquerias",
    BARBERSHOP_EMPLOYEES: "/peluquerias/:barbershopId",
    EMPLOYEE_SCHEDULE: "/peluquerias/:barbershopId/empleados/:employeeId",
    APPOINTMENTS: "/citas",
    PROFILE: "/perfil",
  },
  ADMIN: {
    HOME: "/admin",
    RESERVATIONS: "/admin/reservaciones",
    EMPLOYEES: "/admin/empleados",
  },
  EMPLOYEE: {
    HOME: "/empleado",
    APPOINTMENTS: "/empleado/reservaciones",
  },
  NOT_FOUND: "*",
} as const;
