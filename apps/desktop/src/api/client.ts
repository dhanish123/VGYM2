import axios from 'axios';
import { AuthResponseDTO, GymServiceDTO } from '@vgym/shared';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const desktopClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

desktopClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const desktopApi = {
  async login(email: string, password: string): Promise<AuthResponseDTO> {
    const res = await desktopClient.post<{ data: AuthResponseDTO }>('/auth/login', {
      email,
      password,
    });
    localStorage.setItem('accessToken', res.data.data.accessToken);
    return res.data.data;
  },

  async getServices(): Promise<GymServiceDTO[]> {
    const res = await desktopClient.get<{ data: GymServiceDTO[] }>('/services');
    return res.data.data;
  },
};
