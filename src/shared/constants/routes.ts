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
    EMPLOYEE_REGISTER: "/admin/empleados/registrar/:userId",
    EMPLOYEE_DETAIL: "/admin/empleados/:employeeId",
    CLIENT_DETAIL: "/admin/clientes/:userId",
    BARBERSHOP: "/admin/peluqueria",
    BARBERSHOP_DETAIL: "/admin/peluqueria/:barbershopId",
    BARBERSHOP_EDIT: "/admin/peluqueria/:barbershopId/editar",
  },
  EMPLOYEE: {
    HOME: "/empleado",
    APPOINTMENTS: "/empleado/reservaciones",
  },
  NOT_FOUND: "*",
} as const;
