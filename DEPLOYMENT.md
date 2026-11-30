# DEPLOYMENT.md — Production Deployment & Operations Guide

## 1. Environment Variables Configuration
```env
# Database
DATABASE_URL="file:./dev.db" # or "postgresql://user:password@host:5432/banglar_rajniti?sslmode=require"

# Auth Secrets
SESSION_SECRET="super-secret-random-hex-string-minimum-32-chars"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Initial Super Admin (For initial seed only, or command CLI)
ADMIN_INITIAL_EMAIL="admin@banglarrajniti.com"
ADMIN_INITIAL_PASSWORD="SecureTempPassword!2026"
```

## 2. Database Migrations & Seeding
```bash
# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma db push # or npx prisma migrate deploy

# Run standard initial seed (Categories, Regions, Initial Admin, Sample Editorial Content)
npm run db:seed
```

## 3. Scheduled Publishing Background Service
- An autonomous server-side route `/api/cron/publish` runs periodically (e.g. via Vercel Cron or Linux systemd crontab) to transition `SCHEDULED` articles whose `scheduledFor <= NOW()` into `PUBLISHED` status.

## 4. Production Build & Run
```bash
npm run build
npm start
```

