import { API_PATHS } from "@/shared/constants/api";
import { apiClient } from "@/shared/lib/apiClient";
import type {
  ApiData,
  ApiMessageResponse,
  LoginInput,
  RegisterInput,
  Session,
  User,
} from "@/shared/types/api";

export const authApi = {
  async login(input: LoginInput): Promise<Session> {
    const response = await apiClient.post<ApiData<Session>>(API_PATHS.AUTH.LOGIN, input);
    return response.data.data;
  },

  async register(input: RegisterInput): Promise<User> {
    const response = await apiClient.post<ApiData<User>>(API_PATHS.AUTH.REGISTER, input);
    return response.data.data;
  },

  async me(): Promise<User> {
    const response = await apiClient.get<ApiData<User>>(API_PATHS.AUTH.ME);
    return response.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post<ApiMessageResponse>(API_PATHS.AUTH.LOGOUT);
  },
};
