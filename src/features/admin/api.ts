import { API_PATHS } from "@/shared/constants/api";
import { apiClient } from "@/shared/lib/apiClient";
import type {
  ApiData,
  Appointment,
  AppointmentStatus,
  CreateEmployeeInput,
  Employee,
} from "@/shared/types/api";

export const adminApi = {
  async registerEmployee(barbershopId: string, input: CreateEmployeeInput): Promise<Employee> {
    const response = await apiClient.post<ApiData<Employee>>(
      API_PATHS.BARBERSHOPS.EMPLOYEES(barbershopId),
      input,
    );
    return response.data.data;
  },

  async listBarbershopAppointments(
    barbershopId: string,
    status?: AppointmentStatus,
  ): Promise<Appointment[]> {
    const query = status ? `?status=${status}` : "";
    const response = await apiClient.get<ApiData<Appointment[]>>(
      `${API_PATHS.BARBERSHOPS.APPOINTMENTS(barbershopId)}${query}`,
    );
    return response.data.data;
  },
};
