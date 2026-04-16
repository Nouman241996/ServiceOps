# ServiceOps

A production-style SaaS platform for small service businesses in Germany (electricians, plumbers, cleaners, technicians) to manage customers, appointments, jobs, workers, and invoices.

## Architecture Overview

```
serviceops/
├── apps/
│   ├── api/               # NestJS REST API (TypeScript)
│   │   ├── prisma/        # Database schema & migrations
│   │   └── src/
│   │       ├── common/    # Guards, decorators, filters, utils
│   │       ├── modules/   # Domain modules
│   │       │   ├── auth/
│   │       │   ├── customers/
│   │       │   ├── jobs/
│   │       │   ├── invoices/
│   │       │   ├── service-types/
│   │       │   ├── workers/
│   │       │   ├── dashboard/
│   │       │   └── cron/
│   │       └── prisma/    # Prisma service
│   └── web/               # Next.js Frontend (TypeScript)
│       └── src/
│           ├── app/       # App Router pages
│           ├── components/ # Reusable UI components
│           └── lib/       # API client, auth store, utils
├── packages/
│   └── shared/            # Shared types, enums, DTOs
├── docker-compose.yml
└── turbo.json             # Turborepo config
```

## Tech Stack

| Layer      | Technology                                          |
|------------|-----------------------------------------------------|
| Frontend   | Next.js 14, React 18, TypeScript, Tailwind CSS      |
| Forms      | React Hook Form, Zod validation                     |
| Data       | TanStack Query, Zustand                             |
| Backend    | NestJS 10, TypeScript, Passport JWT                 |
| Database   | PostgreSQL 16, Prisma ORM                           |
| PDF        | PDFKit (German-style invoices)                      |
| Scheduling | @nestjs/schedule (cron jobs)                        |
| Monorepo   | npm workspaces + Turborepo                          |
| DevOps     | Docker, docker-compose, GitHub Actions              |

## Features

### Core
- **Authentication** — JWT-based login, role-based access (admin/worker)
- **Customer Management** — CRUD, search, filters, customer history
- **Job Management** — Full lifecycle (Draft → Scheduled → In Progress → Completed → Invoiced)
- **Invoice Generation** — Create from completed jobs, PDF download (German format)
- **Calendar View** — Weekly calendar with job scheduling
- **Worker Management** — View workers, assigned jobs
- **Service Types** — Configurable service offerings with default prices

### Advanced
- **CSV Import** — Bulk import jobs with validation and error reporting
- **Activity Logging** — Full audit trail on every job
- **Dashboard** — Admin stats (revenue, jobs, customers) and worker view (today's jobs)
- **Background Jobs** — Nightly overdue invoice check, metrics recalculation, auto-assignment
- **PDF Invoices** — German-style Rechnung with MwSt., IBAN, and company details

## Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose (for PostgreSQL)

### 1. Clone and Install

```bash
git clone <repo-url> serviceops
cd serviceops
npm install
```

### 2. Start PostgreSQL

```bash
docker compose up -d postgres
```

### 3. Setup Database

```bash
cd apps/api
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
cd ../..
```

### 4. Start Development

```bash
# Terminal 1 — API
cd apps/api && npm run dev

# Terminal 2 — Web
cd apps/web && npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Demo Credentials

| Role   | Email                        | Password    |
|--------|------------------------------|-------------|
| Admin  | admin@serviceops.de          | password123 |
| Worker | hans.schmidt@serviceops.de   | password123 |

## Docker (Full Stack)

```bash
docker compose up -d
```

This starts PostgreSQL, the API server, and the web frontend. After startup:

```bash
# Run migrations and seed
docker compose exec api npx prisma migrate deploy
docker compose exec api npx prisma db seed
```

## API Endpoints

### Auth
| Method | Endpoint        | Description      |
|--------|-----------------|------------------|
| POST   | /api/auth/login | Login            |
| GET    | /api/auth/me    | Get current user |

### Customers
| Method | Endpoint              | Description     |
|--------|-----------------------|-----------------|
| GET    | /api/customers        | List customers  |
| GET    | /api/customers/:id    | Get customer    |
| POST   | /api/customers        | Create customer |
| PATCH  | /api/customers/:id    | Update customer |
| DELETE | /api/customers/:id    | Soft delete     |

### Jobs
| Method | Endpoint                | Description      |
|--------|-------------------------|------------------|
| GET    | /api/jobs               | List jobs        |
| GET    | /api/jobs/:id           | Get job          |
| POST   | /api/jobs               | Create job       |
| PATCH  | /api/jobs/:id           | Update job       |
| PATCH  | /api/jobs/:id/status    | Update status    |
| GET    | /api/jobs/calendar      | Calendar data    |
| POST   | /api/jobs/import-csv    | CSV import       |

### Invoices
| Method | Endpoint                     | Description         |
|--------|------------------------------|---------------------|
| GET    | /api/invoices                | List invoices       |
| GET    | /api/invoices/:id            | Get invoice         |
| POST   | /api/invoices/from-job/:id   | Create from job     |
| PATCH  | /api/invoices/:id/status     | Update status       |
| GET    | /api/invoices/:id/pdf        | Download PDF        |

### Workers
| Method | Endpoint               | Description    |
|--------|------------------------|----------------|
| GET    | /api/workers           | List workers   |
| GET    | /api/workers/:id/jobs  | Worker's jobs  |

### Dashboard
| Method | Endpoint              | Description      |
|--------|-----------------------|------------------|
| GET    | /api/dashboard/admin  | Admin stats      |
| GET    | /api/dashboard/worker | Worker dashboard |

## Seed Data

The seed script creates:
- 1 admin user + 3 workers
- 15 German customers with realistic addresses
- 5 service types (Installation, Repair, Maintenance, Inspection, Emergency)
- 30 jobs across all statuses
- 8 invoices in various states

## AWS Deployment Guide

The project is structured for future AWS deployment:

| Component  | AWS Service            |
|------------|------------------------|
| Frontend   | Vercel or S3/CloudFront|
| Backend    | ECS Fargate or EC2     |
| Database   | RDS PostgreSQL         |
| Files/PDFs | S3                     |
| CI/CD      | GitHub Actions         |

Steps:
1. Create RDS PostgreSQL instance
2. Build and push Docker images to ECR
3. Deploy API to ECS with environment variables
4. Deploy frontend to Vercel (or build and upload to S3)
5. Configure CloudFront for the frontend
6. Set up environment variables for production

## License

MIT
