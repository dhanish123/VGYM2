import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules } from 'react-native';
import {
  AuthResponseDTO,
  BookingStatus,
  GymServiceDTO,
  OrderStatus,
  TrainerDTO,
  UserDTO,
} from '@vgym/shared';

function resolveApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  const scriptURL: string | undefined =
    NativeModules?.SourceCode?.getConstants?.()?.scriptURL ||
    NativeModules?.SourceCode?.scriptURL;
  if (scriptURL) {
    const match = scriptURL.match(/^https?:\/\/([^/:]+)/);
    if (match && match[1] && match[1] !== 'localhost' && match[1] !== '127.0.0.1') {
      return `http://${match[1]}:5000/api/v1`;
    }
  }
  return 'http://10.0.2.2:5000/api/v1';
}

const API_BASE_URL = resolveApiBaseUrl();

export interface MobileReviewDTO {
  id: string;
  serviceId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface MobileBookingDTO {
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
}

export interface MobileOrderDTO {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: OrderStatus;
  items: Array<{
    id: string;
    serviceId: string;
    title: string;
    quantity: number;
    unitPrice: number;
  }>;
  createdAt: string;
}

export interface MobileAdminSummary {
  totalUsers: number;
  activeServices: number;
  activeTrainers: number;
  totalBookings: number;
  pendingBookings: number;
  totalOrders: number;
  totalRevenue: number;
}

export const mobileApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

mobileApiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await AsyncStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

mobileApiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<{ message?: string }>) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const res = await axios.post<{ data: AuthResponseDTO }>(
            `${API_BASE_URL}/auth/refresh-token`,
            { refreshToken }
          );
          await AsyncStorage.setItem('accessToken', res.data.data.accessToken);
          if (res.data.data.refreshToken) {
            await AsyncStorage.setItem('refreshToken', res.data.data.refreshToken);
          }
          original.headers.Authorization = `Bearer ${res.data.data.accessToken}`;
          return mobileApiClient(original);
        } catch {
          await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
        }
      }
    }
    return Promise.reject(new Error(error.response?.data?.message || error.message));
  }
);

export const mobileApi = {
  async login(email: string, password: string): Promise<AuthResponseDTO> {
    const res = await mobileApiClient.post<{ data: AuthResponseDTO }>('/auth/login', {
      email,
      password,
    });
    await AsyncStorage.setItem('accessToken', res.data.data.accessToken);
    if (res.data.data.refreshToken) {
      await AsyncStorage.setItem('refreshToken', res.data.data.refreshToken);
    }
    return res.data.data;
  },

  async register(payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
    membershipType?: string;
  }): Promise<AuthResponseDTO> {
    const res = await mobileApiClient.post<{ data: AuthResponseDTO }>('/auth/register', payload);
    return res.data.data;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const res = await mobileApiClient.post<{ message: string }>('/auth/forgot-password', { email });
    return { message: res.data.message };
  },

  async getMe(): Promise<UserDTO> {
    const res = await mobileApiClient.get<{ data: UserDTO }>('/users/me');
    return res.data.data;
  },

  async updateMe(payload: Partial<UserDTO>): Promise<UserDTO> {
    const res = await mobileApiClient.patch<{ data: UserDTO }>('/users/me', payload);
    return res.data.data;
  },

  async logout(): Promise<void> {
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    await mobileApiClient.post('/auth/logout', { refreshToken }).catch(() => { });
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
  },

  async getServices(search?: string): Promise<GymServiceDTO[]> {
    const res = await mobileApiClient.get<{ data: GymServiceDTO[] }>('/services', {
      params: search ? { search } : undefined,
    });
    return res.data.data;
  },

  async getServiceReviews(serviceId: string): Promise<MobileReviewDTO[]> {
    const res = await mobileApiClient.get<{ data: MobileReviewDTO[] }>(
      `/reviews/service/${serviceId}`
    );
    return res.data.data;
  },

  async createReview(serviceId: string, rating: number, comment: string): Promise<MobileReviewDTO> {
    const res = await mobileApiClient.post<{ data: MobileReviewDTO }>(
      `/reviews/service/${serviceId}`,
      { rating, comment }
    );
    return res.data.data;
  },

  async getTrainers(): Promise<TrainerDTO[]> {
    const res = await mobileApiClient.get<{ data: TrainerDTO[] }>('/trainers');
    return res.data.data;
  },

  async getMyBookings(): Promise<MobileBookingDTO[]> {
    const res = await mobileApiClient.get<{ data: MobileBookingDTO[] }>('/bookings/my');
    return res.data.data;
  },

  async createBooking(payload: {
    trainerId: string;
    sessionType: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }): Promise<MobileBookingDTO> {
    const res = await mobileApiClient.post<{ data: MobileBookingDTO }>('/bookings', payload);
    return res.data.data;
  },

  async cancelBooking(id: string): Promise<void> {
    await mobileApiClient.patch(`/bookings/${id}/cancel`);
  },

  async createAndVerifyStubOrder(payload: {
    items: Array<{ serviceId: string; quantity: number }>;
    shippingAddress: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      zipCode: string;
    };
  }): Promise<{ orderNumber: string }> {
    const orderRes = await mobileApiClient.post<{
      data: { orderId: string; orderNumber: string; razorpayOrderId: string };
    }>('/payments/razorpay/create-order', payload);

    await mobileApiClient.post('/payments/razorpay/verify', {
      orderId: orderRes.data.data.orderId,
      razorpayOrderId: orderRes.data.data.razorpayOrderId,
      razorpayPaymentId: `pay_mobile_${Date.now()}`,
      razorpaySignature: 'mobile_verified',
    });

    return { orderNumber: orderRes.data.data.orderNumber };
  },

  async getMyOrders(): Promise<MobileOrderDTO[]> {
    const res = await mobileApiClient.get<{ data: MobileOrderDTO[] }>('/orders/my');
    return res.data.data;
  },

  async chatWithAi(
    message: string,
    history: Array<{ sender: 'user' | 'bot'; text: string }>
  ): Promise<{ reply: string; quickReplies: Array<{ text: string; action: string }> }> {
    const res = await mobileApiClient.post<{
      data: { reply: string; quickReplies: Array<{ text: string; action: string }> };
    }>('/ai/chat', { message, history });
    return res.data.data;
  },

  async getAiQuizPlan(score: number): Promise<{
    summary: string;
    workoutPlan: string[];
    recommendedServices: GymServiceDTO[];
  }> {
    const res = await mobileApiClient.post<{
      data: { summary: string; workoutPlan: string[]; recommendedServices: GymServiceDTO[] };
    }>('/ai/recommendations', { score });
    return res.data.data;
  },

  async getAdminSummary(): Promise<MobileAdminSummary> {
    const res = await mobileApiClient.get<{ data: MobileAdminSummary }>('/admin/analytics/summary');
    return res.data.data;
  },

  async listMyUploads(): Promise<
    Array<{ id: string; originalName: string; mimeType: string; sizeBytes: number; createdAt: string }>
  > {
    const res = await mobileApiClient.get<{
      data: Array<{ id: string; originalName: string; mimeType: string; sizeBytes: number; createdAt: string }>;
    }>('/uploads/my');
    return res.data.data;
  },

  async uploadFile(file: { uri: string; name: string; type: string }): Promise<{
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
  }> {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type || 'application/octet-stream',
    } as unknown as Blob);
    formData.append('purpose', 'DOCUMENT');

    const res = await mobileApiClient.post<{
      data: { id: string; originalName: string; mimeType: string; sizeBytes: number; createdAt: string };
    }>('/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  async deleteUpload(id: string): Promise<void> {
    await mobileApiClient.delete(`/uploads/${id}`);
  },
};
