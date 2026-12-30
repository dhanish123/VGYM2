import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

async function bootstrap() {
  const app = await createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`VGym backend listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  async function shutdown(signal: string) {
    console.log(`Received ${signal}. Closing server...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
