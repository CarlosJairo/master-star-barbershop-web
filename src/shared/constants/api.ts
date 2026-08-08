export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export const API_PATHS = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },
  USERS: {
    LIST: "/users",
    BY_ID: (userId: string) => `/users/${userId}`,
    DELETE: (userId: string) => `/users/${userId}`,
  },
  BARBERSHOPS: {
    LIST: "/barbershops",
    BY_ID: (barbershopId: string) => `/barbershops/${barbershopId}`,
    CREATE: "/barbershops",
    STATS: (barbershopId: string) => `/barbershops/${barbershopId}/stats`,
    APPOINTMENTS: (barbershopId: string) => `/barbershops/${barbershopId}/appointments`,
    EMPLOYEES: (barbershopId: string) => `/barbershops/${barbershopId}/employees`,
    EMPLOYEES_TIME_SLOTS: (barbershopId: string, employeeId: string) =>
      `/barbershops/${barbershopId}/employees/${employeeId}/time-slots`,
  },
  EMPLOYEES: {
    BY_ID: (employeeId: string) => `/employees/${employeeId}`,
    SERVICES: (employeeId: string) => `/employees/${employeeId}/services`,
    SCHEDULES: (employeeId: string) => `/employees/${employeeId}/schedules`,
  },
  SERVICES: {
    LIST: "/services",
  },
  APPOINTMENTS: {
    LIST: "/appointments",
    CREATE: "/appointments",
    PAY: (appointmentId: string) => `/appointments/${appointmentId}/pay`,
    CANCEL: (appointmentId: string) => `/appointments/${appointmentId}/cancel`,
    COMPLETE: (appointmentId: string) => `/appointments/${appointmentId}/complete`,
    STATUS: (appointmentId: string) => `/appointments/${appointmentId}/status`,
  },
} as const;
