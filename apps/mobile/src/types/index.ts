// Local type definitions to avoid monorepo dependency issues in EAS builds

export interface UserDTO {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'USER' | 'ADMIN';
  membershipType?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GymServiceDTO {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  price: number;
  imageUrl?: string;
  stock: number;
  featuresJson?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TrainerDTO {
  id: string;
  name: string;
  specialty: string;
  experienceYears: number;
  hourlyRate: number;
  rating: number;
  availabilityJson?: string;
  imageUrl?: string;
  audioUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookingDTO {
  id: string;
  userId: string;
  trainerId: string;
  sessionType: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string;
  totalAmount: number;
  status: OrderStatus;
  shippingAddressJson: string;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface AuthResponseDTO {
  accessToken: string;
  refreshToken: string;
  user: UserDTO;
}

export interface ReviewDTO {
  id: string;
  userId: string;
  serviceId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}
