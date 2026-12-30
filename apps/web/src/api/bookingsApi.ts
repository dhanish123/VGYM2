import { BookingStatus } from '@vgym/shared';
import axiosClient from './axiosClient';

export interface BookingDTO {
  id: string;
  userId: string;
  trainerId: string;
  trainerName: string;
  trainerSpecialty?: string;
  sessionType: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  notes?: string | null;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const bookingsApi = {
  async getMy(): Promise<BookingDTO[]> {
    const res = await axiosClient.get<ApiResponse<BookingDTO[]>>('/bookings/my');
    return res.data.data;
  },

  async getAll(): Promise<BookingDTO[]> {
    const res = await axiosClient.get<ApiResponse<BookingDTO[]>>('/bookings');
    return res.data.data;
  },

  async create(payload: {
    trainerId: string;
    sessionType: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }): Promise<BookingDTO> {
    const res = await axiosClient.post<ApiResponse<BookingDTO>>('/bookings', payload);
    return res.data.data;
  },

  async cancel(id: string): Promise<{ id: string; status: BookingStatus }> {
    const res = await axiosClient.patch<ApiResponse<{ id: string; status: BookingStatus }>>(
      `/bookings/${id}/cancel`
    );
    return res.data.data;
  },

  async updateStatus(id: string, status: BookingStatus): Promise<{ id: string; status: BookingStatus }> {
    const res = await axiosClient.patch<ApiResponse<{ id: string; status: BookingStatus }>>(
      `/bookings/${id}/status`,
      { status }
    );
    return res.data.data;
  },
};
