import { OrderStatus, UserDTO, UserRole } from '@vgym/shared';
import axiosClient from './axiosClient';

export interface AdminAnalyticsSummary {
  totalUsers: number;
  activeServices: number;
  activeTrainers: number;
  totalBookings: number;
  pendingBookings: number;
  totalOrders: number;
  totalRevenue: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    status: OrderStatus;
    createdAt: string;
  }>;
}

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  status: OrderStatus;
  itemCount: number;
  paymentStatus: string;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const adminApi = {
  async getAnalyticsSummary(): Promise<AdminAnalyticsSummary> {
    const res = await axiosClient.get<ApiResponse<AdminAnalyticsSummary>>(
      '/admin/analytics/summary'
    );
    return res.data.data;
  },

  async listUsers(page = 1, limit = 50): Promise<{ items: UserDTO[]; total: number }> {
    const res = await axiosClient.get<ApiResponse<{ items: UserDTO[]; total: number }>>(
      '/users',
      { params: { page, limit } }
    );
    return res.data.data;
  },

  async updateUserRole(userId: string, role: UserRole): Promise<UserDTO> {
    const res = await axiosClient.patch<ApiResponse<UserDTO>>(
      `/users/${userId}/role`,
      { role }
    );
    return res.data.data;
  },

  async updateUserStatus(userId: string, isActive: boolean): Promise<UserDTO> {
    const res = await axiosClient.patch<ApiResponse<UserDTO>>(
      `/users/${userId}/status`,
      { isActive }
    );
    return res.data.data;
  },

  async listOrders(): Promise<AdminOrderRow[]> {
    const res = await axiosClient.get<ApiResponse<AdminOrderRow[]>>('/orders');
    return res.data.data;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    await axiosClient.patch(`/orders/${orderId}/status`, { status });
  },
};
