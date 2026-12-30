import { AuthenticatedUser } from '../middleware/auth';
import { UnauthorizedError } from '../utils/AppError';
import * as usersService from '../modules/users/users.service';
import * as servicesService from '../modules/services/services.service';
import * as trainersService from '../modules/trainers/trainers.service';
import * as bookingsService from '../modules/bookings/bookings.service';
import * as reviewsService from '../modules/reviews/reviews.service';
import * as adminService from '../modules/admin/admin.service';
import { ForbiddenError } from '../utils/AppError';

export interface GraphQLContext {
  user: AuthenticatedUser | null;
}

function requireAuth(ctx: GraphQLContext): AuthenticatedUser {
  if (!ctx.user) {
    throw new UnauthorizedError('Authentication required');
  }
  return ctx.user;
}

export const resolvers = {
  Query: {
    me: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      return usersService.getUserById(user.id);
    },
    services: async (
      _: unknown,
      args: { search?: string; category?: string }
    ) => {
      return servicesService.listServices({
        search: args.search,
        category: args.category,
      });
    },
    service: async (_: unknown, args: { id: string }) => {
      return servicesService.getServiceById(args.id);
    },
    trainers: async () => {
      return trainersService.listTrainers(false);
    },
    myBookings: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      return bookingsService.listMyBookings(user.id);
    },
    serviceReviews: async (_: unknown, args: { serviceId: string }) => {
      return reviewsService.listReviewsByService(args.serviceId);
    },
    adminDashboardStats: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const user = requireAuth(ctx);
      if (user.role !== 'ADMIN') {
        throw new ForbiddenError('Admin access required');
      }
      return adminService.getAdminAnalyticsSummary();
    },
  },
  Mutation: {
    createBooking: async (
      _: unknown,
      args: {
        trainerId: string;
        sessionType: string;
        startTime: string;
        endTime: string;
        notes?: string;
      },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      return bookingsService.createBooking(user.id, args);
    },
    cancelBooking: async (
      _: unknown,
      args: { id: string },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      return bookingsService.cancelMyBooking(args.id, user.id);
    },
    createReview: async (
      _: unknown,
      args: { serviceId: string; rating: number; comment: string },
      ctx: GraphQLContext
    ) => {
      const user = requireAuth(ctx);
      return reviewsService.createReview(user.id, args.serviceId, {
        rating: args.rating,
        comment: args.comment,
      });
    },
  },
};
