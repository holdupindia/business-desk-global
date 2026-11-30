# FIREBASE_DEPLOYMENT.md — Firebase Deployment Guide

## 1. Firebase App Hosting Overview
Since **Banglar Rajniti** is built with **Next.js 15 (App Router, Server Components, API routes, Dynamic Rendering)**, it requires a Node.js runtime environment for Server-Side Rendering (SSR). 

The official, modern standard for Next.js SSR apps on Firebase is **Firebase App Hosting** (powered by Google Cloud Run).

---

## 2. Prerequisites
1. **Firebase Project**: Create a project in [Firebase Console](https://console.firebase.google.com).
2. **Blaze Plan**: App Hosting requires the pay-as-you-go Blaze plan (Cloud Run compute requirements).
3. **Managed Database (PostgreSQL)**:
   - For production, use a hosted PostgreSQL instance (e.g. Supabase, Neon, AWS RDS, or Google Cloud SQL).
   - In `prisma/schema.prisma`, update provider to `"postgresql"`:
     ```prisma
     datasource db {
       provider = "postgresql"
       url      = env("DATABASE_URL")
     }
     ```

---

## 3. Step-by-Step Deployment Instructions

### Method A: Automated GitHub Integration (Recommended)
1. Push your repository to GitHub:
   ```bash
   git add .
   git commit -m "feat: complete news portal and apphosting config"
   git push origin main
   ```
2. Open [Firebase Console](https://console.firebase.google.com).
3. Navigate to **Build > App Hosting**.
4. Click **Get Started** and connect your GitHub repository.
5. Set:
   - **Root directory**: `/`
   - **Live branch**: `main`
6. Add your Environment Secrets in Firebase Console (or Google Cloud Secret Manager):
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `SESSION_SECRET`: A 32+ character random secret string.
   - `NEXT_PUBLIC_APP_URL`: Your production domain.
7. Click **Finish and Deploy**. Firebase will automatically build and deploy every time you push to `main`.

---

### Method B: Firebase CLI Deployment
```bash
# 1. Login to Firebase CLI
firebase login

# 2. Initialize App Hosting backend
firebase apphosting:backends:create --project <your-project-id>

# 3. Deploy
firebase deploy
```

