import { OrderStatus } from '@vgym/shared';
import axiosClient from './axiosClient';

export interface CreateRazorpayOrderPayload {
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
}

export interface CreateRazorpayOrderResponse {
  orderId: string;
  orderNumber: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface VerifyRazorpayPaymentPayload {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: OrderStatus;
  items: Array<{
    id: string;
    serviceId: string;
    title: string;
    imageUrl?: string | null;
    quantity: number;
    unitPrice: number;
  }>;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const paymentsApi = {
  async createRazorpayOrder(
    payload: CreateRazorpayOrderPayload
  ): Promise<CreateRazorpayOrderResponse> {
    const res = await axiosClient.post<ApiResponse<CreateRazorpayOrderResponse>>(
      '/payments/razorpay/create-order',
      payload
    );
    return res.data.data;
  },

  async verifyRazorpayPayment(
    payload: VerifyRazorpayPaymentPayload
  ): Promise<{ orderId: string; orderNumber: string; status: string }> {
    const res = await axiosClient.post<
      ApiResponse<{ orderId: string; orderNumber: string; status: string }>
    >('/payments/razorpay/verify', payload);
    return res.data.data;
  },

  async getMyOrders(): Promise<OrderDTO[]> {
    const res = await axiosClient.get<ApiResponse<OrderDTO[]>>('/orders/my');
    return res.data.data;
  },
};
