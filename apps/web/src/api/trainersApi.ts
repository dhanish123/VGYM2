import { TrainerDTO } from '@vgym/shared';
import axiosClient from './axiosClient';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const trainersApi = {
  async getAll(): Promise<TrainerDTO[]> {
    const res = await axiosClient.get<ApiResponse<TrainerDTO[]>>('/trainers');
    return res.data.data;
  },

  async getById(id: string): Promise<TrainerDTO> {
    const res = await axiosClient.get<ApiResponse<TrainerDTO>>(`/trainers/${id}`);
    return res.data.data;
  },

  async create(payload: Partial<TrainerDTO>): Promise<TrainerDTO> {
    const res = await axiosClient.post<ApiResponse<TrainerDTO>>('/trainers', payload);
    return res.data.data;
  },

  async update(id: string, payload: Partial<TrainerDTO>): Promise<TrainerDTO> {
    const res = await axiosClient.put<ApiResponse<TrainerDTO>>(`/trainers/${id}`, payload);
    return res.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/trainers/${id}`);
  },
};
