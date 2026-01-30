# Fenriz Gym Admin Backend

Node.js + Express + Prisma backend for the Fenriz Gym Management System.

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod
- **PDF Generation**: PDFKit

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Copy the example environment file and update with your settings:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/fenriz_gym?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

### 3. Setup Database

Generate Prisma client:

```bash
npm run db:generate
```

Push schema to database:

```bash
npm run db:push
```

Or run migrations:

```bash
npm run db:migrate
```

### 4. Seed Database

```bash
npm run db:seed
```

This creates:
- Admin user: `admin@fenriz-gym.com` / `Admin123!`
- Staff user: `staff@fenriz-gym.com` / `Staff123!`
- Sample membership plans
- Sample trainers (matching Fenriz team)
- Sample members with memberships

### 5. Start Development Server

```bash
npm run dev
```

Server runs at `http://localhost:5000`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with email/password |
| POST | `/api/auth/logout` | Logout (invalidate token) |
| GET | `/api/auth/me` | Get current user profile |
| POST | `/api/auth/register` | Create new user (admin only) |
| POST | `/api/auth/change-password` | Change password |

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard/summary` | Get dashboard statistics |
| GET | `/api/notifications/expiring-members` | Get members with expiring memberships |

### Members

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/members` | List members (paginated, searchable) |
| GET | `/api/members/:id` | Get member details |
| POST | `/api/members` | Create member |
| PUT | `/api/members/:id` | Update member |
| DELETE | `/api/members/:id` | Soft delete member |
| GET | `/api/members/:id/membership-history` | Get membership history |
| POST | `/api/members/:id/membership` | Add membership |

### Membership Plans

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/plans` | List all plans |
| GET | `/api/plans/:id` | Get plan details |
| POST | `/api/plans` | Create plan |
| PUT | `/api/plans/:id` | Update plan |
| DELETE | `/api/plans/:id` | Deactivate plan |

### Payments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payments` | List payments (filtered) |
| GET | `/api/payments/:id` | Get payment details |
| POST | `/api/payments` | Record payment |

### Invoices

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/invoices` | List invoices |
| GET | `/api/invoices/:id` | Get invoice details |
| POST | `/api/invoices` | Create invoice |
| GET | `/api/invoices/:id/pdf` | Download PDF |

### Staff

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/staff` | List staff |
| GET | `/api/staff/:id` | Get staff details |
| POST | `/api/staff` | Create staff |
| PUT | `/api/staff/:id` | Update staff |
| DELETE | `/api/staff/:id` | Deactivate staff |

### Trainers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trainers` | List trainers |
| GET | `/api/trainers/:id` | Get trainer details |
| POST | `/api/trainers` | Create trainer |
| PUT | `/api/trainers/:id` | Update trainer |
| DELETE | `/api/trainers/:id` | Deactivate trainer |

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Role-Based Access Control

| Role | Permissions |
|------|-------------|
| ADMIN | Full access to all resources |
| MANAGER | Read/write members, plans, payments, invoices; read staff/trainers |
| STAFF | Read/write members and payments; read plans |
| TRAINER | Read-only access to members and plans |

## Database Schema

See `prisma/schema.prisma` for the complete database schema.

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run migrations
- `npm run db:seed` - Seed database
- `npm run db:studio` - Open Prisma Studio

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts    # Prisma client instance
│   │   └── env.ts         # Environment configuration
│   ├── middleware/
│   │   ├── auth.ts        # JWT authentication
│   │   ├── rbac.ts        # Role-based access control
│   │   └── errorHandler.ts
│   ├── controllers/       # Request handlers
│   ├── routes/            # API routes
│   ├── validators/        # Zod schemas
│   ├── services/          # Business logic
│   └── index.ts           # Entry point
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Seed data
├── package.json
└── tsconfig.json
```
