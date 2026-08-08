import { API_PATHS } from "@/shared/constants/api";
import { apiClient } from "@/shared/lib/apiClient";
import type {
  ApiData,
  ApiMessageResponse,
  Role,
  UpdateProfileInput,
  User,
} from "@/shared/types/api";

export const usersApi = {
  async list(params: { role?: Role; search?: string } = {}): Promise<User[]> {
    const query = new URLSearchParams();
    if (params.role) query.set("role", params.role);
    if (params.search) query.set("search", params.search);
    const qs = query.toString();
    const response = await apiClient.get<ApiData<User[]>>(
      qs ? `${API_PATHS.USERS.LIST}?${qs}` : API_PATHS.USERS.LIST,
    );
    return response.data.data;
  },

  async get(userId: string): Promise<User> {
    const response = await apiClient.get<ApiData<User>>(API_PATHS.USERS.BY_ID(userId));
    return response.data.data;
  },

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<User> {
    const response = await apiClient.patch<ApiData<User>>(API_PATHS.USERS.BY_ID(userId), input);
    return response.data.data;
  },

  async delete(userId: string): Promise<void> {
    await apiClient.delete<ApiMessageResponse>(API_PATHS.USERS.DELETE(userId));
  },
};
