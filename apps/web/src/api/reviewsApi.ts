import axiosClient from './axiosClient';

export interface ReviewDTO {
  id: string;
  serviceId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const reviewsApi = {
  async listByService(serviceId: string): Promise<ReviewDTO[]> {
    const res = await axiosClient.get<ApiResponse<ReviewDTO[]>>(`/reviews/service/${serviceId}`);
    return res.data.data;
  },

  async create(serviceId: string, payload: { rating: number; comment: string }): Promise<ReviewDTO> {
    const res = await axiosClient.post<ApiResponse<ReviewDTO>>(
      `/reviews/service/${serviceId}`,
      payload
    );
    return res.data.data;
  },

  async update(id: string, payload: { rating?: number; comment?: string }): Promise<ReviewDTO> {
    const res = await axiosClient.put<ApiResponse<ReviewDTO>>(`/reviews/${id}`, payload);
    return res.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/reviews/${id}`);
  },
};
