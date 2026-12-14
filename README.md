# Mother Haleema (RA) Public School (MHPS) – Official Website & CMS

**Location:** Azad Nagar, Bhuli Road, Dhanbad, Jharkhand – 828104  
**Phone:** +91 8271840389  
**Email:** mhrps.dhn@gmail.com  

A complete, responsive, full-stack school website and dynamic Content Management System (CMS) built with React, TypeScript, Tailwind CSS, Node.js/Express, Prisma ORM, and PostgreSQL.

---

## 1. Architecture Overview

- **Frontend (`client/`):** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, React Hook Form, Zod, Lucide Icons.
- **Backend (`server/`):** Node.js, Express, TypeScript, Helmet, CORS, Express Rate Limit, Multer + Sharp (automatic WebP image optimization), JWT HTTP-only cookie authentication, `bcryptjs` password hashing, and Role-Based Access Control (RBAC).
- **Database:** PostgreSQL with Prisma ORM (`server/prisma/schema.prisma`) covering 26 normalized relational models with UUID primary keys, foreign keys, indexes, soft deletes, and audit logging.
- **File Storage:** Local object storage (`server/uploads/images` & `server/uploads/documents`) with MIME type & file size validation, storing metadata and URLs in PostgreSQL.

---

## 2. Local Development Instructions

### Prerequisites
- Node.js v20+ (tested on v26.13.0)
- PostgreSQL 15+ (or Docker Desktop with `docker-compose.yml`)

### Step 1: Configure Environment Variables
Copy `.env.example` to `server/.env` and update `DATABASE_URL`, `JWT_SECRET`, and initial admin credentials:
```bash
cp .env.example server/.env
```

### Step 2: Start PostgreSQL (Optional via Docker)
```bash
docker compose up -d
```

### Step 3: Install Dependencies & Setup Database
```bash
npm install
npm --prefix server install
npm --prefix client install

npm --prefix server run db:generate
npm --prefix server exec -- prisma db push
npm --prefix server run db:seed
```

### Step 4: Run Development Servers
```bash
npm run dev
```
- **Public Website:** `http://localhost:5173`
- **Admin Portal:** `http://localhost:5173/admin/login`
- **Backend API:** `http://localhost:4000/api/health`

---

## 3. Admin Setup & Roles

The seed script (`server/prisma/seed.ts`) creates 4 RBAC roles enforced on the backend:
1. **SUPER_ADMIN** – Full access to all modules, settings, users, and audit logs.
2. **ACADEMIC_ADMIN** – Manage academic years, classes, subjects, syllabus, assignments, calendar, and notices.
3. **ADMISSION_ADMIN** – Manage admission enquiries, documents checklist, and contact enquiries.
4. **CONTENT_ADMIN** – Manage website pages, gallery, achievements, mandatory disclosure, notices, and school info.

Initial Super Admin credentials are read from `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `server/.env`. **Change the default password immediately after first login.**

---

## 4. Production Deployment Guide

1. Set `NODE_ENV=production` and a strong 64+ character `JWT_SECRET` in `server/.env`.
2. Set `CLIENT_ORIGIN` to your production domain (e.g., `https://www.mhps.edu.in`).
3. Build both client and server:
   ```bash
   npm run build
   ```
4. Run database migrations:
   ```bash
   npm --prefix server exec -- prisma migrate deploy
   ```
5. Start the Node.js server (serves both `/api/*` and the compiled `client/dist` SPA):
   ```bash
   npm start
   ```
6. Put Nginx or Caddy in front with HTTPS (Let's Encrypt) and reverse-proxy to port `4000`.

---

## 5. Database Backup & Recovery Strategy

- **Daily Automated Backup (`pg_dump`):**
  ```bash
  pg_dump -U postgres -d mhps_school -F c -f /backups/mhps_$(date +%Y%m%d).dump
  ```
- **Restore:**
  ```bash
  pg_restore -U postgres -d mhps_school --clean --if-exists /backups/mhps_YYYYMMDD.dump
  ```
- Also back up `server/uploads/` regularly alongside the database dump so PDFs and gallery images remain in sync.
