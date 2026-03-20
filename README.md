# Library Management System

Production-oriented fullstack project for managing books, readers, borrowing flow, and reports.

## 1. System Overview

- Backend: Node.js + Express + Prisma + PostgreSQL
- Frontend: React + Vite
- Runtime (production): Docker + Docker Compose
- Edge/Static serving: Nginx (inside frontend container)
- Auth: JWT Bearer token

Main services:

- frontend (Nginx, public entry)
- backend (REST API)
- db (PostgreSQL 16)

Default URLs when running via Docker Compose:

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

## 2. Core Features

- Authentication and profile check:
	- Login
	- Current user (/me)
- User management (admin/librarian roles)
- Reader management
- Book management:
	- Categories
	- Book titles
	- Physical copies and copy status
- Borrow/return workflow
- Reports:
	- Dashboard metrics
	- Top borrowed titles
	- Unreturned records

## 3. Production Deployment (Docker Compose)

### 3.1 Prerequisites

- Docker Engine 24+
- Docker Compose v2+
- Available ports: 5173, 5000, 5432

### 3.2 Start services

From repository root:

```bash
docker compose up -d --build
```

Check status:

```bash
docker compose ps
```

Tail logs:

```bash
docker compose logs -f frontend backend db
```

Stop services:

```bash
docker compose down
```

Stop and remove database volume:

```bash
docker compose down -v
```

## 4. Credentials Seeded by Default

At startup, backend currently seeds default users (idempotent seed script):

- admin / admin123
- librarian1 / librarian123

Important:

- Change default passwords immediately in production.
- Never expose default credentials in public environments.

## 5. Environment Configuration

Current compose file sets these backend variables:

- NODE_ENV=production
- PORT=5000
- DATABASE_URL=postgresql://postgres:postgres123@db:5432/library_db?schema=public
- JWT_SECRET=super_secret_jwt_key_change_in_production
- JWT_EXPIRES_IN=24h

Frontend build arg:

- VITE_API_URL=/api

Because frontend Nginx proxies /api to backend, browser calls remain same-origin.

Recommendation for real production:

- Move secrets out of docker-compose.yml into a secret manager or CI/CD runtime variables.
- Rotate JWT_SECRET and DB credentials per environment.

## 6. Local Development (without full Docker stack)

### 6.1 Database only

```bash
docker compose up -d db
```

### 6.2 Backend

```bash
cd backend
npm install
```

Create backend/.env:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/library_db?schema=public
JWT_SECRET=change_me
JWT_EXPIRES_IN=24h
NODE_ENV=development
```

Initialize Prisma and seed:

```bash
npx prisma generate
npx prisma db push
npm run prisma:seed
```

Run backend:

```bash
npm run dev
```

### 6.3 Frontend

```bash
cd frontend
npm install
```

Create frontend/.env:

```env
VITE_API_URL=http://localhost:5000/api
```

Run frontend:

```bash
npm run dev
```

## 7. API Quick Reference

Base URL: /api

- GET /health
- POST /auth/login
- GET /auth/me
- /users
- /readers
- /books
- /borrow
- /reports

Auth header format:

```http
Authorization: Bearer <token>
```

## 8. Production Operations

### 8.1 Health check

```bash
curl http://localhost:5000/api/health
```

Expected response:

```json
{
	"status": "ok",
	"timestamp": "2026-03-20T10:00:00.000Z"
}
```

### 8.2 Database backup

```bash
docker exec -t library-db pg_dump -U postgres -d library_db > backup_$(date +%F).sql
```

### 8.3 Database restore

```bash
cat backup_YYYY-MM-DD.sql | docker exec -i library-db psql -U postgres -d library_db
```

### 8.4 Rolling update (simple)

```bash
docker compose pull
docker compose up -d --build
```

## 9. Security Hardening Checklist

- Replace default DB username/password.
- Replace JWT_SECRET with long random secret.
- Enable HTTPS at ingress/reverse proxy layer.
- Restrict CORS to trusted origins.
- Remove default seeded credentials for production environments.
- Apply least-privilege policy for database access.
- Add centralized logging and alerting.
- Add rate limiting for auth endpoints.

## 10. Important Runtime Note

Current backend container command performs:

- prisma db push --accept-data-loss
- seed execution
- server start

This is convenient for demo/lab environments, but not ideal for strict production.

For hardened production, prefer:

- Versioned Prisma migrations
- prisma migrate deploy during release
- One-time seed job (not every restart)

## 11. Project Structure

```text
.
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   └── modules/
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```
