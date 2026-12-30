import { AuthResponseDTO, UserDTO } from '@vgym/shared';
import axiosClient from './axiosClient';

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  membershipType?: string;
}

export interface ApiSuccessResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponseDTO> {
    const res = await axiosClient.post<ApiSuccessResponse<AuthResponseDTO>>(
      '/auth/login',
      { email: payload.email, password: payload.password }
    );
    return res.data.data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponseDTO> {
    const res = await axiosClient.post<ApiSuccessResponse<AuthResponseDTO>>(
      '/auth/register',
      payload
    );
    return res.data.data;
  },

  async refreshToken(refreshToken?: string | null): Promise<AuthResponseDTO> {
    const res = await axiosClient.post<ApiSuccessResponse<AuthResponseDTO>>(
      '/auth/refresh-token',
      refreshToken ? { refreshToken } : {}
    );
    return res.data.data;
  },

  async logout(refreshToken?: string | null): Promise<void> {
    await axiosClient.post(
      '/auth/logout',
      refreshToken ? { refreshToken } : {}
    );
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const res = await axiosClient.post<{ success: boolean; message: string }>(
      '/auth/forgot-password',
      { email }
    );
    return { message: res.data.message };
  },

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const res = await axiosClient.post<{ success: boolean; message: string }>(
      '/auth/reset-password',
      { token, newPassword }
    );
    return { message: res.data.message };
  },

  async getMe(): Promise<UserDTO> {
    const res = await axiosClient.get<ApiSuccessResponse<UserDTO>>('/users/me');
    return res.data.data;
  },

  async updateMe(payload: Partial<UserDTO>): Promise<UserDTO> {
    const res = await axiosClient.patch<ApiSuccessResponse<UserDTO>>(
      '/users/me',
      payload
    );
    return res.data.data;
  },
};
