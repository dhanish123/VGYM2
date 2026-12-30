import { GymServiceDTO } from '@vgym/shared';
import axiosClient from './axiosClient';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface ServiceItem extends GymServiceDTO {
  image?: string | null;
  sales?: Array<{ month: number; value: number }>;
}

export const servicesApi = {
  async getAll(params?: { search?: string; category?: string }): Promise<ServiceItem[]> {
    const res = await axiosClient.get<ApiResponse<ServiceItem[]>>('/services', { params });
    return res.data.data.map((s) => ({
      ...s,
      image: s.imageUrl,
    }));
  },

  async getById(id: string): Promise<ServiceItem> {
    const res = await axiosClient.get<ApiResponse<ServiceItem>>(`/services/${id}`);
    return {
      ...res.data.data,
      image: res.data.data.imageUrl,
    };
  },

  async create(payload: Partial<ServiceItem>): Promise<ServiceItem> {
    const res = await axiosClient.post<ApiResponse<ServiceItem>>('/services', payload);
    return res.data.data;
  },

  async update(id: string, payload: Partial<ServiceItem>): Promise<ServiceItem> {
    const res = await axiosClient.put<ApiResponse<ServiceItem>>(`/services/${id}`, payload);
    return res.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/services/${id}`);
  },
};
