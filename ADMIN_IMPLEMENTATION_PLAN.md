# Fenriz Gym Admin Panel - Implementation Complete

## Quick Start

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

### Frontend Setup

```bash
# From root directory
npm install
npm run dev
```

### Access

- **Website**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin
- **API**: http://localhost:5000

### Test Credentials

- **Admin**: admin@fenriz-gym.com / Admin123!
- **Staff**: staff@fenriz-gym.com / Staff123!

---

# Fenriz Gym Admin Panel - Implementation Plan

## Phase 1: Codebase Analysis Summary

### Tech Stack Found
| Category | Technology |
|----------|------------|
| Framework | React 19.2.4 (TypeScript) |
| Build Tool | Vite 6.2.0 |
| Styling | Tailwind CSS (CDN) + Inline styles |
| Icons | Lucide React |
| State Management | React useState/useEffect (local state) |
| Routing | None (single page app) |
| API Client | Native fetch |
| Font | Inter (Google Fonts) |
| External Services | Google Gemini AI API |

### Design System Analysis

#### Color Palette
- **Background Primary**: `#0a0a0a` (near black)
- **Background Secondary**: `#0f0f0f` (slightly lighter)
- **Background Tertiary**: `#1a1a1a`, `zinc-800`, `zinc-900`
- **Accent Color**: `#ff6b00` (orange) - used for CTAs, highlights
- **Accent Gradient**: `linear-gradient(135deg, #ff6b00, #ff8c00)`
- **Text Primary**: `#ffffff` (white)
- **Text Secondary**: `text-secondary` class (muted gray)
- **Border Subtle**: `#2a2a2a`

#### Typography
- Font Family: 'Inter', sans-serif
- Headings: `font-extrabold` / `font-black`, `tracking-tighter`, uppercase
- Labels: `text-[10px]`, `font-bold`, `tracking-[0.2em]` / `tracking-[0.3em]`, uppercase
- Body: `text-sm` / `text-base`, `text-secondary`, `leading-relaxed`

#### UI Patterns
- **Buttons Primary**: `accent-gradient px-10 py-5 font-bold text-xs tracking-widest text-black`
- **Buttons Secondary**: `border border-white px-10 py-5 font-bold text-xs tracking-widest hover:bg-white hover:text-black`
- **Cards**: `border border-subtle bg-black/40 p-10` with hover state `hover:border-white`
- **Inputs**: `bg-black border border-subtle p-2 text-sm rounded focus:outline-none focus:border-accent`
- **Modals**: `bg-[#0a0a0a] border border-subtle shadow-2xl` with backdrop `bg-black/90 backdrop-blur-md`
- **Tables/Lists**: Dark backgrounds with subtle borders
- **Hover Effects**: grayscale to color, scale transforms, border color changes

### Folder Structure
```
fenriz-gym-clone/
├── components/
│   ├── Navigation.tsx
│   ├── Hero.tsx
│   ├── CourseCard.tsx
│   ├── AIChat.tsx
│   └── LiveCoach.tsx
├── services/
│   └── geminiService.ts
├── App.tsx
├── index.tsx
├── index.html
├── types.ts
├── constants.tsx
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env.local
```

---

## Phase 2: Implementation Architecture

### Frontend Admin Routes (to add)
Since the app currently has no routing, we will implement React Router for admin panel:

```
/admin/login          - Admin login page
/admin/dashboard      - Main dashboard with stats
/admin/members        - Member management (CRUD + search/filter)
/admin/members/:id    - Member detail view with history
/admin/plans          - Membership plans management
/admin/payments       - Payments & invoice management
/admin/staff          - Staff management
/admin/trainers       - Trainer management
/admin/settings       - Admin settings
```

### New Components Needed (matching existing style)

#### Layout Components
- `AdminLayout.tsx` - Sidebar + header wrapper
- `AdminSidebar.tsx` - Navigation sidebar with accent styling
- `AdminHeader.tsx` - Top bar with user info

#### UI Components (reusable)
- `AdminButton.tsx` - Primary/secondary button variants
- `AdminInput.tsx` - Styled form inputs
- `AdminCard.tsx` - Stats/info cards
- `AdminTable.tsx` - Data table with pagination
- `AdminModal.tsx` - Modal dialog matching existing style
- `AdminBadge.tsx` - Status badges
- `AdminSelect.tsx` - Dropdown select
- `AdminSearch.tsx` - Search input component
- `AdminPagination.tsx` - Pagination controls
- `AdminAlert.tsx` - Alert/notification component

#### Page Components
- `AdminLogin.tsx`
- `AdminDashboard.tsx`
- `MembersPage.tsx`
- `MemberDetailPage.tsx`
- `MemberForm.tsx`
- `PlansPage.tsx`
- `PaymentsPage.tsx`
- `InvoicePage.tsx`
- `StaffPage.tsx`
- `TrainersPage.tsx`

### Backend Folder Structure
```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── env.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── rbac.ts
│   │   ├── errorHandler.ts
│   │   └── validation.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── Member.ts
│   │   ├── MembershipPlan.ts
│   │   ├── MembershipHistory.ts
│   │   ├── Payment.ts
│   │   ├── Invoice.ts
│   │   ├── Staff.ts
│   │   ├── Trainer.ts
│   │   └── AuditLog.ts
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── dashboard.ts
│   │   ├── members.ts
│   │   ├── plans.ts
│   │   ├── payments.ts
│   │   ├── invoices.ts
│   │   ├── staff.ts
│   │   └── trainers.ts
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── dashboardController.ts
│   │   ├── memberController.ts
│   │   ├── planController.ts
│   │   ├── paymentController.ts
│   │   ├── invoiceController.ts
│   │   ├── staffController.ts
│   │   └── trainerController.ts
│   ├── services/
│   │   ├── authService.ts
│   │   ├── pdfService.ts
│   │   └── notificationService.ts
│   ├── validators/
│   │   ├── authValidator.ts
│   │   ├── memberValidator.ts
│   │   └── paymentValidator.ts
│   ├── utils/
│   │   └── helpers.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── index.ts
├── package.json
├── tsconfig.json
└── .env
```

---

## Phase 3: Database Schema Design (Prisma)

```prisma
// User model for admin/staff authentication
model User {
  id            String    @id @default(uuid())
  email         String    @unique
  password      String
  firstName     String
  lastName      String
  role          Role      @default(STAFF)
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  auditLogs     AuditLog[]
}

enum Role {
  ADMIN
  MANAGER
  STAFF
  TRAINER
}

model Member {
  id                String              @id @default(uuid())
  memberNumber      String              @unique
  firstName         String
  lastName          String
  email             String              @unique
  phone             String?
  dateOfBirth       DateTime?
  gender            Gender?
  address           String?
  city              String?
  postalCode        String?
  emergencyContact  String?
  emergencyPhone    String?
  profileImage      String?
  status            MemberStatus        @default(ACTIVE)
  joinDate          DateTime            @default(now())
  notes             String?
  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt
  memberships       MembershipHistory[]
  payments          Payment[]
  invoices          Invoice[]
}

enum Gender {
  MALE
  FEMALE
  OTHER
}

enum MemberStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
  EXPIRED
}

model MembershipPlan {
  id            String              @id @default(uuid())
  name          String
  description   String?
  durationMonths Int
  price         Decimal             @db.Decimal(10, 2)
  coursesPerMonth Int?              // null = unlimited
  features      String[]
  isActive      Boolean             @default(true)
  isBestSeller  Boolean             @default(false)
  createdAt     DateTime            @default(now())
  updatedAt     DateTime            @updatedAt
  memberships   MembershipHistory[]
}

model MembershipHistory {
  id            String          @id @default(uuid())
  member        Member          @relation(fields: [memberId], references: [id])
  memberId      String
  plan          MembershipPlan  @relation(fields: [planId], references: [id])
  planId        String
  startDate     DateTime
  endDate       DateTime
  status        MembershipStatus @default(ACTIVE)
  price         Decimal         @db.Decimal(10, 2)
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt
}

enum MembershipStatus {
  ACTIVE
  EXPIRED
  CANCELLED
  FROZEN
}

model Payment {
  id            String        @id @default(uuid())
  member        Member        @relation(fields: [memberId], references: [id])
  memberId      String
  amount        Decimal       @db.Decimal(10, 2)
  paymentMethod PaymentMethod
  paymentDate   DateTime      @default(now())
  status        PaymentStatus @default(COMPLETED)
  reference     String?
  notes         String?
  invoice       Invoice?      @relation(fields: [invoiceId], references: [id])
  invoiceId     String?
  createdAt     DateTime      @default(now())
}

enum PaymentMethod {
  CASH
  CARD
  BANK_TRANSFER
  SEPA
}

enum PaymentStatus {
  PENDING
  COMPLETED
  FAILED
  REFUNDED
}

model Invoice {
  id            String        @id @default(uuid())
  invoiceNumber String        @unique
  member        Member        @relation(fields: [memberId], references: [id])
  memberId      String
  amount        Decimal       @db.Decimal(10, 2)
  tax           Decimal       @db.Decimal(10, 2)
  total         Decimal       @db.Decimal(10, 2)
  status        InvoiceStatus @default(UNPAID)
  dueDate       DateTime
  paidDate      DateTime?
  items         Json          // Array of line items
  payments      Payment[]
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
}

enum InvoiceStatus {
  UNPAID
  PAID
  OVERDUE
  CANCELLED
}

model Staff {
  id            String    @id @default(uuid())
  firstName     String
  lastName      String
  email         String    @unique
  phone         String?
  position      String
  department    String?
  hireDate      DateTime
  salary        Decimal?  @db.Decimal(10, 2)
  isActive      Boolean   @default(true)
  profileImage  String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model Trainer {
  id            String    @id @default(uuid())
  firstName     String
  lastName      String
  email         String    @unique
  phone         String?
  specialties   String[]  // e.g., ["MMA", "BJJ", "Muay Thai"]
  rank          String?
  rankImage     String?
  bio           String?
  profileImage  String?
  hireDate      DateTime
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model AuditLog {
  id          String    @id @default(uuid())
  user        User      @relation(fields: [userId], references: [id])
  userId      String
  action      String
  entity      String
  entityId    String?
  oldValues   Json?
  newValues   Json?
  ipAddress   String?
  userAgent   String?
  createdAt   DateTime  @default(now())
}
```

---

## Phase 4: API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/logout` - Logout (invalidate token)
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/refresh` - Refresh JWT token

### Dashboard
- `GET /api/admin/dashboard/summary` - Stats overview

### Members
- `GET /api/members` - List members (pagination, search, filters)
- `GET /api/members/:id` - Get member details
- `POST /api/members` - Create member
- `PUT /api/members/:id` - Update member
- `DELETE /api/members/:id` - Soft delete member
- `GET /api/members/:id/membership-history` - Get membership history
- `POST /api/members/:id/membership` - Add new membership

### Membership Plans
- `GET /api/plans` - List all plans
- `GET /api/plans/:id` - Get plan details
- `POST /api/plans` - Create plan
- `PUT /api/plans/:id` - Update plan
- `DELETE /api/plans/:id` - Deactivate plan

### Payments
- `GET /api/payments` - List payments
- `POST /api/payments` - Record payment
- `GET /api/payments/:id` - Get payment details

### Invoices
- `GET /api/invoices` - List invoices
- `GET /api/invoices/:id` - Get invoice details
- `GET /api/invoices/:id/pdf` - Download PDF
- `POST /api/invoices` - Create invoice

### Staff
- `GET /api/staff` - List staff
- `GET /api/staff/:id` - Get staff details
- `POST /api/staff` - Create staff
- `PUT /api/staff/:id` - Update staff
- `DELETE /api/staff/:id` - Deactivate staff

### Trainers
- `GET /api/trainers` - List trainers
- `GET /api/trainers/:id` - Get trainer details
- `POST /api/trainers` - Create trainer
- `PUT /api/trainers/:id` - Update trainer
- `DELETE /api/trainers/:id` - Deactivate trainer

### Notifications
- `GET /api/notifications/expiring-members` - Members expiring in 7/14/30 days

---

## Phase 5: Implementation Checklist

### Backend Tasks
- [ ] Initialize Node.js + Express + TypeScript project
- [ ] Setup Prisma with PostgreSQL
- [ ] Create database schema
- [ ] Implement JWT authentication
- [ ] Implement RBAC middleware
- [ ] Create validation schemas with Zod
- [ ] Implement all controllers
- [ ] Create PDF generation service
- [ ] Setup error handling middleware
- [ ] Create seed data
- [ ] Add API documentation

### Frontend Tasks
- [ ] Install React Router
- [ ] Create admin layout components
- [ ] Create reusable UI components matching design
- [ ] Implement admin login page
- [ ] Implement dashboard page
- [ ] Implement members management
- [ ] Implement plans management
- [ ] Implement payments & invoices
- [ ] Implement staff & trainers management
- [ ] Add protected routes
- [ ] Create API service layer
- [ ] Add loading states and error handling

---

## Design Reference Notes

### Key Styling Classes to Use
```css
/* Backgrounds */
bg-[#0a0a0a]  /* Primary */
bg-[#0f0f0f]  /* Secondary */
bg-zinc-900   /* Tertiary */
bg-black/40   /* Cards */

/* Accent */
accent-gradient  /* Primary buttons */
text-accent      /* Highlights */
border-accent    /* Active states */

/* Borders */
border-subtle   /* Default borders */
border-white    /* Hover states */

/* Text */
text-white           /* Primary text */
text-secondary       /* Muted text */
text-[10px] font-bold tracking-[0.2em] uppercase  /* Labels */

/* Effects */
hover:scale-105 transition-transform  /* Button hover */
grayscale hover:grayscale-0           /* Image hover */
backdrop-blur-md                      /* Modal backdrop */
```

### Animation Classes
```css
transition-all duration-500
hover:border-white transition-colors
animate-fade-in
```
