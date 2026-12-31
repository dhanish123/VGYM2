import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import healthRoutes from './routes/health.routes';
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import servicesRoutes from './modules/services/services.routes';
import reviewsRoutes from './modules/reviews/reviews.routes';
import trainersRoutes from './modules/trainers/trainers.routes';
import bookingsRoutes from './modules/bookings/bookings.routes';
import uploadsRoutes from './modules/uploads/uploads.routes';
import ordersRoutes from './modules/orders/orders.routes';
import paymentsRoutes from './modules/payments/payments.routes';
import adminRoutes from './modules/admin/admin.routes';
import aiRoutes from './modules/ai/ai.routes';
import { mountGraphQL } from './graphql';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export async function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: env.NODE_ENV === 'production' ? undefined : false,
    })
  );
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow any origin for now to debug
        callback(null, true);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  app.use('/api/v1/health', healthRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', usersRoutes);
  app.use('/api/v1/services', servicesRoutes);
  app.use('/api/v1/reviews', reviewsRoutes);
  app.use('/api/v1/trainers', trainersRoutes);
  app.use('/api/v1/bookings', bookingsRoutes);
  app.use('/api/v1/uploads', uploadsRoutes);
  app.use('/api/v1/orders', ordersRoutes);
  app.use('/api/v1/payments', paymentsRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/ai', aiRoutes);

  await mountGraphQL(app);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
