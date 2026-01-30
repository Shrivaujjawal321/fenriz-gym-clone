// Admin Panel Types

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'MANAGER' | 'STAFF' | 'TRAINER';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface Member {
  id: string;
  memberNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  address?: string;
  city?: string;
  postalCode?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  profileImage?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'EXPIRED';
  joinDate: string;
  notes?: string;
  currentPlan?: string;
  membershipEnds?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  description?: string;
  durationMonths: number;
  price: string;
  coursesPerMonth?: number | null;
  features: string[];
  isActive: boolean;
  isBestSeller: boolean;
}

export interface MembershipHistory {
  id: string;
  memberId: string;
  planId: string;
  plan: {
    id: string;
    name: string;
    durationMonths: number;
  };
  startDate: string;
  endDate: string;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'FROZEN';
  price: string;
}

export interface Payment {
  id: string;
  memberId: string;
  member: {
    id: string;
    memberNumber: string;
    firstName: string;
    lastName: string;
  };
  amount: string;
  paymentMethod: 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'SEPA';
  paymentDate: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  reference?: string;
  notes?: string;
  invoice?: {
    id: string;
    invoiceNumber: string;
  };
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  memberId: string;
  member: {
    id: string;
    memberNumber: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  amount: string;
  tax: string;
  total: string;
  status: 'UNPAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  dueDate: string;
  paidDate?: string;
  items: InvoiceItem[];
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position: string;
  department?: string;
  hireDate: string;
  salary?: string;
  isActive: boolean;
  profileImage?: string;
}

export interface Trainer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  specialties: string[];
  rank?: string;
  rankImage?: string;
  bio?: string;
  profileImage?: string;
  hireDate: string;
  isActive: boolean;
}

export interface DashboardSummary {
  members: {
    total: number;
    active: number;
    expired: number;
    suspended: number;
    inactive: number;
  };
  expiring: {
    in7Days: number;
    in30Days: number;
  };
  revenue: {
    today: string;
    thisMonth: string;
  };
  counts: {
    plans: number;
    trainers: number;
    staff: number;
  };
  recent: {
    members: Member[];
    payments: Payment[];
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  error: string;
  details?: { field: string; message: string }[];
}
