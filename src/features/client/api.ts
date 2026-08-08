import { API_PATHS } from "@/shared/constants/api";
import { apiClient } from "@/shared/lib/apiClient";
import type {
  ApiData,
  ApiMessageResponse,
  Barbershop,
  BarbershopStats,
  CreateBarbershopInput,
  Employee,
  ScheduleDay,
  Service,
  UpdateBarbershopInput,
} from "@/shared/types/api";

export const clientApi = {
  async listBarbershops(city?: string): Promise<Barbershop[]> {
    const response = await apiClient.get<ApiData<Barbershop[]>>(API_PATHS.BARBERSHOPS.LIST, {
      params: { city },
    });
    return response.data.data;
  },

  async getBarbershop(barbershopId: string): Promise<Barbershop> {
    const response = await apiClient.get<ApiData<Barbershop>>(
      API_PATHS.BARBERSHOPS.BY_ID(barbershopId),
    );
    return response.data.data;
  },

  async createBarbershop(input: CreateBarbershopInput): Promise<Barbershop> {
    const response = await apiClient.post<ApiData<Barbershop>>(API_PATHS.BARBERSHOPS.CREATE, input);
    return response.data.data;
  },

  async updateBarbershop(barbershopId: string, input: UpdateBarbershopInput): Promise<Barbershop> {
    const response = await apiClient.patch<ApiData<Barbershop>>(
      API_PATHS.BARBERSHOPS.BY_ID(barbershopId),
      input,
    );
    return response.data.data;
  },

  async deleteBarbershop(barbershopId: string): Promise<void> {
    await apiClient.delete<ApiMessageResponse>(API_PATHS.BARBERSHOPS.BY_ID(barbershopId));
  },

  async getBarbershopStats(barbershopId: string): Promise<BarbershopStats> {
    const response = await apiClient.get<ApiData<BarbershopStats>>(
      API_PATHS.BARBERSHOPS.STATS(barbershopId),
    );
    return response.data.data;
  },

  async listEmployees(barbershopId: string): Promise<Employee[]> {
    const response = await apiClient.get<ApiData<Employee[]>>(
      API_PATHS.BARBERSHOPS.EMPLOYEES(barbershopId),
    );
    return response.data.data;
  },

  async getEmployee(employeeId: string): Promise<Employee> {
    const response = await apiClient.get<ApiData<Employee>>(API_PATHS.EMPLOYEES.BY_ID(employeeId));
    return response.data.data;
  },

  async listEmployeeServices(employeeId: string): Promise<Service[]> {
    const response = await apiClient.get<ApiData<Service[]>>(
      API_PATHS.EMPLOYEES.SERVICES(employeeId),
    );
    return response.data.data;
  },

  async listEmployeeSchedules(
    employeeId: string,
    from?: string,
    to?: string,
    durationMinutes?: number,
  ): Promise<ScheduleDay[]> {
    const response = await apiClient.get<ApiData<ScheduleDay[]>>(
      API_PATHS.EMPLOYEES.SCHEDULES(employeeId),
      { params: { from, to, durationMinutes } },
    );
    return response.data.data;
  },

  async listServices(): Promise<Service[]> {
    const response = await apiClient.get<ApiData<Service[]>>(API_PATHS.SERVICES.LIST);
    return response.data.data;
  },
};
