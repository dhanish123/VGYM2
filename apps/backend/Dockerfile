FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/backend/package.json apps/backend/

RUN npm ci --workspace=@vgym/shared --workspace=@vgym/backend --include-workspace-root

COPY packages/shared packages/shared
COPY apps/backend apps/backend

RUN npm run build --workspace=@vgym/shared
RUN npx --workspace=@vgym/backend prisma generate
RUN npm run build --workspace=@vgym/backend

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/packages/shared/package.json ./packages/shared/
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/apps/backend/prisma ./apps/backend/prisma
COPY --from=builder /app/apps/backend/package.json ./apps/backend/

EXPOSE 5000
CMD ["sh", "-c", "npx --workspace=@vgym/backend prisma migrate deploy && node apps/backend/dist/server.js"]
