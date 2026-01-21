import axios, { AxiosInstance } from 'axios';
import type { Home, Expense, Balance, AuthResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    });
  }

  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  clearToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  async login(
    email: string,
    name: string,
    provider: 'google' | 'email',
    image?: string
  ): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/login', {
      email,
      name,
      provider,
      image,
    });
    if (response.data.token) {
      this.setToken(response.data.token);
    }
    return response.data;
  }

  async getHomes(): Promise<Home[]> {
    const response = await this.client.get<Home[]>('/homes');
    return response.data;
  }

  async getHome(homeId: string): Promise<Home> {
    const response = await this.client.get<Home>(`/homes/${homeId}`);
    return response.data;
  }

  async createHome(
    name: string,
    description?: string,
    currency: string = 'USD'
  ): Promise<Home> {
    const response = await this.client.post<Home>('/homes', {
      name,
      description,
      currency,
    });
    return response.data;
  }

  async joinHome(inviteCode: string): Promise<Home> {
    const response = await this.client.post<Home>('/homes/join', {
      inviteCode,
    });
    return response.data;
  }

  async updateHome(
    homeId: string,
    updates: {
      name?: string;
      description?: string;
      currency?: string;
    }
  ): Promise<Home> {
    const response = await this.client.patch<Home>(`/homes/${homeId}`, updates);
    return response.data;
  }

  async deleteHome(homeId: string): Promise<void> {
    await this.client.delete(`/homes/${homeId}`);
  }

  async regenerateInviteCode(homeId: string): Promise<Home> {
    const response = await this.client.post<Home>(`/homes/${homeId}/invite`);
    return response.data;
  }

  async removeMember(homeId: string, userId: string): Promise<Home> {
    const response = await this.client.delete<Home>(
      `/homes/${homeId}/members/${userId}`
    );
    return response.data;
  }

  async getExpenses(homeId: string): Promise<Expense[]> {
    const response = await this.client.get<Expense[]>(
      `/homes/${homeId}/expenses`
    );
    return response.data;
  }

  async createExpense(
    homeId: string,
    amount: number,
    description: string
  ): Promise<Expense> {
    const response = await this.client.post<Expense>(
      `/homes/${homeId}/expenses`,
      {
        amount,
        description,
      }
    );
    return response.data;
  }

  async getBalance(homeId: string): Promise<Balance> {
    const response = await this.client.get<Balance>(`/homes/${homeId}/balance`);
    return response.data;
  }
}

export const apiClient = new ApiClient();
