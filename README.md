<div align="center">

# ServiceOps

**A full-stack SaaS platform for service businesses to manage jobs, customers, workers, and invoices.**

[![CI](https://github.com/Nouman241996/ServiceOps/actions/workflows/ci.yml/badge.svg)](https://github.com/Nouman241996/ServiceOps/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-100%25-3178C6?logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=next.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green.svg)

Built for small service businesses in Germany — electricians, plumbers, cleaners, technicians — to run their day-to-day operations from a single dashboard.

</div>

---

## Highlights

- **Monorepo** — Turborepo + npm workspaces with shared type package
- **End-to-end type safety** — Shared DTOs & enums between API and frontend
- **Role-based access** — JWT auth with admin and worker roles
- **Job lifecycle** — Draft → Scheduled → Assigned → In Progress → Completed → Invoiced
- **PDF invoices** — German-style *Rechnung* with MwSt., IBAN, and company details
- **CSV import** — Bulk import jobs with row-level validation and error reporting
- **Background cron** — Overdue invoice detection, metrics recalculation
- **Dockerized** — One-command full-stack setup with docker compose

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, Tailwind CSS |
| **State & Forms** | TanStack Query, Zustand, React Hook Form + Zod |
| **Backend** | NestJS 10, Passport JWT, class-validator |
| **Database** | PostgreSQL 16, Prisma ORM |
| **PDF Generation** | PDFKit |
| **Cron Jobs** | @nestjs/schedule |
| **Monorepo** | Turborepo, npm workspaces |
| **CI/CD** | GitHub Actions, Docker, docker compose |

---

## Architecture

```
serviceops/
├── apps/
│   ├── api/                 # NestJS REST API
│   │   ├── prisma/          # Schema, migrations, seed
│   │   └── src/
│   │       ├── common/      # Guards, decorators, filters, utils
│   │       └── modules/     # auth, customers, jobs, invoices,
│   │                        # workers, service-types, dashboard, cron
│   └── web/                 # Next.js 14 Frontend
│       └── src/
│           ├── app/         # App Router (dashboard, login)
│           ├── components/  # Layout + reusable UI components
│           └── lib/         # API client, auth store, utils
├── packages/
│   └── shared/              # Shared enums, DTOs, types
├── docker-compose.yml
├── turbo.json
└── .github/workflows/       # CI pipeline
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **Docker** (for PostgreSQL)

### 1. Install

```bash
git clone https://github.com/Nouman241996/ServiceOps.git
cd ServiceOps
npm install
```

### 2. Start the Database

```bash
docker compose up -d postgres
```

### 3. Setup & Seed

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 4. Run

```bash
npm run dev
```

| Service | URL |
|---|---|
| Web App | [http://localhost:3000](http://localhost:3000) |
| API | [http://localhost:4000/api](http://localhost:4000/api) |

### Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@serviceops.de` | `password123` |
| Worker | `hans.schmidt@serviceops.de` | `password123` |

---

## Docker (Full Stack)

Spin up the entire platform with one command:

```bash
docker compose up -d
```

This starts **PostgreSQL**, the **NestJS API**, and the **Next.js frontend**.

---

## API Reference

<details>
<summary><strong>Auth</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Login, returns JWT |
| `GET` | `/api/auth/me` | Get current user |

</details>

<details>
<summary><strong>Customers</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/customers` | List (paginated, searchable) |
| `GET` | `/api/customers/:id` | Get by ID |
| `POST` | `/api/customers` | Create |
| `PATCH` | `/api/customers/:id` | Update |
| `DELETE` | `/api/customers/:id` | Soft delete |

</details>

<details>
<summary><strong>Jobs</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/jobs` | List (paginated, filterable) |
| `GET` | `/api/jobs/:id` | Get with activity logs |
| `POST` | `/api/jobs` | Create (admin) |
| `PATCH` | `/api/jobs/:id` | Update |
| `PATCH` | `/api/jobs/:id/status` | Update status |
| `GET` | `/api/jobs/calendar` | Calendar view data |
| `POST` | `/api/jobs/import-csv` | Bulk CSV import |

</details>

<details>
<summary><strong>Invoices</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/invoices` | List (paginated) |
| `GET` | `/api/invoices/:id` | Get by ID |
| `POST` | `/api/invoices/from-job/:jobId` | Generate from completed job |
| `PATCH` | `/api/invoices/:id/status` | Update status |
| `GET` | `/api/invoices/:id/pdf` | Download PDF |

</details>

<details>
<summary><strong>Workers</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/workers` | List active workers |
| `POST` | `/api/workers` | Create worker (admin) |
| `GET` | `/api/workers/:id/jobs` | Get assigned jobs |

</details>

<details>
<summary><strong>Dashboard</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/admin` | Revenue, job stats, trends |
| `GET` | `/api/dashboard/worker` | Today's jobs, schedule |

</details>

---

## Database Schema

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    Users     │     │  Customers   │     │ ServiceTypes │
│──────────────│     │──────────────│     │──────────────│
│ id           │     │ id           │     │ id           │
│ firstName    │     │ companyName  │     │ name         │
│ lastName     │     │ contactName  │     │ defaultPrice │
│ email        │     │ phone/email  │     │ duration     │
│ role (enum)  │     │ address      │     │ isActive     │
│ passwordHash │     │ isDeleted    │     └──────┬───────┘
└──────┬───────┘     └──────┬───────┘            │
       │                    │                    │
       │    ┌───────────────┴────────────────────┘
       │    │
       ▼    ▼
┌──────────────────┐     ┌──────────────┐
│      Jobs        │────▶│   Invoices   │
│──────────────────│     │──────────────│
│ jobNumber        │     │ invoiceNumber│
│ title            │     │ subtotal     │
│ status (enum)    │     │ taxRate (19%)│
│ priority         │     │ totalAmount  │
│ scheduledDate    │     │ status       │
│ location         │     │ pdfFilename  │
│ price            │     └──────────────┘
│ activityLogs[ ]  │
│ attachments[ ]   │
└──────────────────┘
```

---

## Seed Data

The seed script (`npm run db:seed`) creates a realistic dataset:

- **4 users** — 1 admin + 3 workers
- **15 customers** — German businesses with real city names
- **5 service types** — Installation, Repair, Maintenance, Inspection, Emergency
- **30 jobs** — Distributed across all statuses and priorities
- **8 invoices** — Draft, sent, paid, and overdue states

---

## Deployment

| Component | Recommended Service |
|---|---|
| Frontend | Vercel / S3 + CloudFront |
| Backend | ECS Fargate / Railway |
| Database | RDS PostgreSQL / Supabase |
| File Storage | S3 |
| CI/CD | GitHub Actions (included) |

---

## Project Structure Decisions

| Decision | Rationale |
|---|---|
| Monorepo with Turborepo | Shared types, single CI, atomic changes |
| NestJS modules | Domain-driven, injectable, testable |
| Prisma ORM | Type-safe queries, easy migrations |
| App Router (Next.js) | Server components, nested layouts |
| Zod + React Hook Form | Runtime + compile-time form validation |
| Role-based guards | Reusable `@Roles()` decorator pattern |
| Soft deletes | Data integrity for invoiced customers |

---

## License

[MIT](LICENSE)
