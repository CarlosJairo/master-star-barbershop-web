export type Role = "USER" | "ADMIN" | "EMPLOYEE";

export type AppointmentStatus = "PENDING" | "COMPLETED" | "CANCELLED";

export type PaymentMethod = "CASH" | "CARD" | "TRANSFER";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  birthDate: string | null;
  avatar: string | null;
  roles: Role[];
}

export interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  price: string;
  image: string | null;
}

export interface ScheduleDayRange {
  day: number;
  open: string;
  close: string;
}

export interface Barbershop {
  id: string;
  name: string;
  address: string;
  city: string;
  schedule: ScheduleDayRange[];
  weekSchedule: string;
  weekendSchedule: string;
  profilePhoto: string | null;
  ownerId: string;
  owner?: User;
}

export interface TimeSlot {
  id: string;
  date: string;
  startTime: string;
  available: boolean;
}

export interface ScheduleDay {
  date: string;
  slots: TimeSlot[];
}

export interface Employee {
  id: string;
  specialty: string;
  description: string | null;
  hireDate: string;
  nationalId: string;
  emergencyContact: string | null;
  baseSalary: string;
  address: string | null;
  barbershopId: string;
  user: User;
  services: Service[];
}

export interface AppointmentService {
  id: string;
  name: string;
  price: string;
}

export interface Appointment {
  id: string;
  client: User;
  employee: {
    id: string;
    user: User;
  };
  barbershop: {
    id: string;
    name: string;
  };
  status: AppointmentStatus;
  paid: boolean;
  paymentMethod: PaymentMethod;
  durationMinutes: number;
  scheduledFor: string;
  timeSlot: TimeSlot | null;
  services: AppointmentService[];
  payment: {
    id: string;
    amount: string;
    method: string;
    paidAt: string;
  } | null;
}

export interface Session {
  user: User;
  accessToken: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  birthDate?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface CreateBarbershopInput {
  name: string;
  address: string;
  city: string;
  schedule: ScheduleDayRange[];
  profilePhoto?: string;
}

export interface UpdateBarbershopInput {
  name?: string;
  address?: string;
  city?: string;
  schedule?: ScheduleDayRange[];
  profilePhoto?: string;
}

export interface BarbershopStats {
  total: number;
  pending: number;
  completed: number;
  cancelled: number;
}

export type SlotDurationMinutes = 15 | 30 | 45 | 60;

export interface GenerateTimeSlotsInput {
  weekdays: number[];
  startTime: string;
  endTime: string;
  slotDurationMinutes: SlotDurationMinutes;
  fromDate: string;
  toDate: string;
}

export interface CreateEmployeeInput {
  userId: string;
  specialty: string;
  description?: string;
  hireDate: string;
  nationalId: string;
  emergencyContact?: string;
  baseSalary: string;
  address?: string;
  serviceIds: string[];
}

export interface CreateAppointmentInput {
  clientId?: string;
  employeeId: string;
  barbershopId: string;
  serviceIds: string[];
  timeSlotId: string;
  paymentMethod?: PaymentMethod;
}

export interface UpdateAppointmentStatusInput {
  status: AppointmentStatus;
}

export interface UpdateProfileInput {
  avatar: string;
}

export interface ApiData<T> {
  data: T;
  message?: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface ApiMessageResponse {
  message: string;
}
