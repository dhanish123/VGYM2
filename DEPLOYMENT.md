# VGym Platform – Setup & Deployment Guide

## 1. Local Development (Docker + Workspaces)

1. Copy `.env.example` to `.env` and configure secrets.
2. Start MSSQL 2022:
   ```bash
   docker compose up -d mssql
   ```
3. Run Prisma migrations & seed initial data:
   ```bash
   npm run prisma:migrate --workspace=@vgym/backend
   npm run prisma:seed --workspace=@vgym/backend
   ```
4. Start Backend & Web in parallel:
   ```bash
   npm run dev:backend
   npm run dev:web
   ```
5. Default seeded accounts:
   - **Admin:** `admin@vgym.com` / `Admin@123456`
   - **User:** `vgym@example.com` / `Password123`

## 2. Full Stack via Docker Compose

```bash
docker compose up --build -d
```
- Web: `http://localhost`
- Backend REST: `http://localhost:5000/api/v1/health`
- Backend GraphQL: `http://localhost:5000/graphql`

## 3. Production Hosting

### Frontend (Vercel or AWS S3 + CloudFront)
- Root directory: `apps/web`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_API_URL=https://api.yourdomain.com/api/v1`, `VITE_RAZORPAY_KEY_ID=<live_key>`

### Backend (AWS ECS Fargate or EC2)
- Build & push `apps/backend/Dockerfile` to Amazon ECR.
- Put behind an Application Load Balancer (ALB) with ACM HTTPS certificate.
- Store secrets (`DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `RAZORPAY_KEY_SECRET`, `AWS_*`) in AWS Secrets Manager / SSM Parameter Store.
- Set `CORS_ORIGINS` to your production web domain(s).

### Database (Microsoft SQL Server)
- Use **Amazon RDS for SQL Server** inside private VPC subnets.
- Run `npx prisma migrate deploy` during CI/CD before rolling out new ECS tasks.

### File Storage (AWS S3)
- Create a private S3 bucket and configure `AWS_S3_BUCKET`, `AWS_REGION`, and IAM credentials/task role with `s3:PutObject`, `s3:GetObject`, and `s3:DeleteObject`.

## 4. Mobile & Desktop Apps

- **Mobile (`apps/mobile`):**
  ```bash
  npm install --workspace=@vgym/mobile
  npm run android --workspace=@vgym/mobile
  npm run ios --workspace=@vgym/mobile
  ```
- **Windows Desktop (`apps/desktop`):**
  ```bash
  npm install --workspace=@vgym/desktop
  npm run dist:win --workspace=@vgym/desktop
  ```
