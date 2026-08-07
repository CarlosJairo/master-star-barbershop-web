import { API_PATHS } from "@/shared/constants/api";
import { apiClient } from "@/shared/lib/apiClient";
import type {
  ApiData,
  Barbershop,
  CreateBarbershopInput,
  Employee,
  ScheduleDay,
  Service,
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
  ): Promise<ScheduleDay[]> {
    const response = await apiClient.get<ApiData<ScheduleDay[]>>(
      API_PATHS.EMPLOYEES.SCHEDULES(employeeId),
      { params: { from, to } },
    );
    return response.data.data;
  },

  async listServices(): Promise<Service[]> {
    const response = await apiClient.get<ApiData<Service[]>>(API_PATHS.SERVICES.LIST);
    return response.data.data;
  },
};
