import { API_PATHS } from "@/shared/constants/api";
import { MESSAGES } from "@/shared/constants/messages";
import { apiClient } from "@/shared/lib/apiClient";
import type {
  ApiData,
  Appointment,
  AppointmentStatus,
  CreateAppointmentInput,
  PaymentMethod,
} from "@/shared/types/api";

export interface AppointmentListParams {
  status?: AppointmentStatus;
  employeeId?: string;
  barbershopId?: string;
}

export const appointmentApi = {
  async list(params: AppointmentListParams = {}): Promise<Appointment[]> {
    const query = new URLSearchParams();
    if (params.status) query.set("status", params.status);
    if (params.employeeId) query.set("employeeId", params.employeeId);
    if (params.barbershopId) query.set("barbershopId", params.barbershopId);
    const qs = query.toString();
    const response = await apiClient.get<ApiData<Appointment[]>>(
      qs ? `${API_PATHS.APPOINTMENTS.LIST}?${qs}` : API_PATHS.APPOINTMENTS.LIST,
    );
    return response.data.data;
  },

  async create(input: CreateAppointmentInput): Promise<Appointment> {
    const response = await apiClient.post<ApiData<Appointment>>(
      API_PATHS.APPOINTMENTS.CREATE,
      input,
    );
    return response.data.data;
  },

  async pay(appointmentId: string, method: PaymentMethod): Promise<Appointment> {
    const response = await apiClient.post<ApiData<Appointment>>(
      API_PATHS.APPOINTMENTS.PAY(appointmentId),
      { method },
    );
    return response.data.data;
  },

  async cancel(appointmentId: string): Promise<Appointment> {
    const response = await apiClient.put<ApiData<Appointment>>(
      API_PATHS.APPOINTMENTS.CANCEL(appointmentId),
    );
    return response.data.data;
  },

  async complete(appointmentId: string): Promise<Appointment> {
    const response = await apiClient.put<ApiData<Appointment>>(
      API_PATHS.APPOINTMENTS.COMPLETE(appointmentId),
    );
    return response.data.data;
  },
};

export function appointmentTotal(appointment: Appointment): number {
  return appointment.services.reduce((total, service) => total + Number(service.price), 0);
}

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: MESSAGES.APPOINTMENTS.STATUS_PENDING,
  COMPLETED: MESSAGES.APPOINTMENTS.STATUS_COMPLETED,
  CANCELLED: MESSAGES.APPOINTMENTS.STATUS_CANCELLED,
};

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "CASH", label: MESSAGES.PAYMENT.CASH },
  { value: "CARD", label: MESSAGES.PAYMENT.CARD },
  { value: "TRANSFER", label: MESSAGES.PAYMENT.TRANSFER },
];
