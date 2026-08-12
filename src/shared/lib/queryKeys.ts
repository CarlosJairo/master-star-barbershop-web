import type { AppointmentStatus } from "@/shared/types/api";

export const queryKeys = {
  barbershops: ["barbershops"] as const,
  barbershop: (barbershopId: string) => ["barbershops", barbershopId] as const,
  barbershopStats: (barbershopId: string) => ["barbershops", barbershopId, "stats"] as const,
  barbershopEmployees: (barbershopId: string) =>
    ["barbershops", barbershopId, "employees"] as const,
  employees: ["employees"] as const,
  employee: (employeeId: string) => ["employees", employeeId] as const,
  employeeServices: (employeeId: string) => ["employees", employeeId, "services"] as const,
  employeeSchedules: (employeeId: string, from?: string, to?: string, durationMinutes?: number) =>
    ["employees", employeeId, "schedules", { from, to, durationMinutes }] as const,
  services: ["services"] as const,
  appointments: (params: Record<string, string | undefined>) => ["appointments", params] as const,
  appointmentsPrefix: ["appointments"] as const,
  barbershopAppointments: (barbershopId: string, status?: AppointmentStatus) =>
    ["barbershop-appointments", barbershopId, status] as const,
  barbershopAppointmentsPrefix: ["barbershop-appointments"] as const,
  users: (params: Record<string, string | undefined>) => ["users", params] as const,
  user: (userId: string) => ["users", userId] as const,
  myBarbershop: (ownerId: string) => ["my-barbershop", ownerId] as const,
  myBarbershopPrefix: ["my-barbershop"] as const,
} as const;
