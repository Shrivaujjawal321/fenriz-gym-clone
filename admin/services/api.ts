// API Service for Admin Panel

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('admin_token', token);
    } else {
      localStorage.removeItem('admin_token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('admin_token');
    }
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    // Handle PDF downloads
    if (response.headers.get('content-type')?.includes('application/pdf')) {
      return response.blob() as unknown as T;
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<{ token: string; user: any; message: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async logout() {
    return this.request<{ message: string }>('/auth/logout', {
      method: 'POST',
    });
  }

  async getMe() {
    return this.request<{ user: any }>('/auth/me');
  }

  // Dashboard
  async getDashboardSummary() {
    return this.request<any>('/admin/dashboard/summary');
  }

  async getExpiringMembers(days: number = 7) {
    return this.request<any>(`/notifications/expiring-members?days=${days}`);
  }

  // Members
  async getMembers(params: Record<string, any> = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request<any>(`/members${queryString ? `?${queryString}` : ''}`);
  }

  async getMember(id: string) {
    return this.request<any>(`/members/${id}`);
  }

  async createMember(data: any) {
    return this.request<any>('/members', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateMember(id: string, data: any) {
    return this.request<any>(`/members/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteMember(id: string) {
    return this.request<any>(`/members/${id}`, {
      method: 'DELETE',
    });
  }

  async getMembershipHistory(memberId: string) {
    return this.request<any>(`/members/${memberId}/membership-history`);
  }

  async addMembership(memberId: string, data: any) {
    return this.request<any>(`/members/${memberId}/membership`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Plans
  async getPlans(includeInactive: boolean = false) {
    return this.request<any>(`/plans${includeInactive ? '?includeInactive=true' : ''}`);
  }

  async getPlan(id: string) {
    return this.request<any>(`/plans/${id}`);
  }

  async createPlan(data: any) {
    return this.request<any>('/plans', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePlan(id: string, data: any) {
    return this.request<any>(`/plans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePlan(id: string) {
    return this.request<any>(`/plans/${id}`, {
      method: 'DELETE',
    });
  }

  // Payments
  async getPayments(params: Record<string, any> = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request<any>(`/payments${queryString ? `?${queryString}` : ''}`);
  }

  async getPayment(id: string) {
    return this.request<any>(`/payments/${id}`);
  }

  async createPayment(data: any) {
    return this.request<any>('/payments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Invoices
  async getInvoices(params: Record<string, any> = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request<any>(`/invoices${queryString ? `?${queryString}` : ''}`);
  }

  async getInvoice(id: string) {
    return this.request<any>(`/invoices/${id}`);
  }

  async createInvoice(data: any) {
    return this.request<any>('/invoices', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async downloadInvoicePDF(id: string) {
    return this.request<Blob>(`/invoices/${id}/pdf`);
  }

  // Staff
  async getStaff(includeInactive: boolean = false) {
    return this.request<any>(`/staff${includeInactive ? '?includeInactive=true' : ''}`);
  }

  async getStaffMember(id: string) {
    return this.request<any>(`/staff/${id}`);
  }

  async createStaff(data: any) {
    return this.request<any>('/staff', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStaff(id: string, data: any) {
    return this.request<any>(`/staff/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStaff(id: string) {
    return this.request<any>(`/staff/${id}`, {
      method: 'DELETE',
    });
  }

  // Trainers
  async getTrainers(includeInactive: boolean = false) {
    return this.request<any>(`/trainers${includeInactive ? '?includeInactive=true' : ''}`);
  }

  async getTrainer(id: string) {
    return this.request<any>(`/trainers/${id}`);
  }

  async createTrainer(data: any) {
    return this.request<any>('/trainers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTrainer(id: string, data: any) {
    return this.request<any>(`/trainers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTrainer(id: string) {
    return this.request<any>(`/trainers/${id}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiService();
export default api;
