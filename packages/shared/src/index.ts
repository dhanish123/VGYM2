export type UserRole = 'USER' | 'ADMIN';

export type MembershipType = 'basic' | 'standard' | 'premium';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' | 'CANCELLED';

export type PaymentStatus = 'CREATED' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED';

export interface UserDTO {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  membershipType?: string | null;
  avatarUrl?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface AuthResponseDTO {
  user: UserDTO;
  accessToken: string;
  refreshToken?: string;
}

export interface GymServiceDTO {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  price: number;
  imageUrl?: string | null;
  stock: number;
  features?: string[];
  isActive: boolean;
}

export interface TrainerDTO {
  id: string;
  name: string;
  specialty: string;
  experienceYears: number;
  hourlyRate: number;
  rating: number;
  availability?: string[];
  imageUrl?: string | null;
  audioUrl?: string | null;
  isActive: boolean;
}

export interface ApiErrorResponse {
  success: false;
  code: string;
  message: string;
  details?: unknown;
}
