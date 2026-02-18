import type {
  User,
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  RegisterDto,
  LoginDto,
  AuthResponse,
  TaskQueryOptions,
  PaginatedTasks,
  ErrorResponse,
} from '@/types';

class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    
    if (typeof window !== 'undefined') {
      this.refreshToken = localStorage.getItem('refreshToken');
    }
  }

  
  private setTokens(accessToken: string, refreshToken: string): void {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('refreshToken', refreshToken);
    }
  }

  private clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('refreshToken');
    }
  }

  private getAccessToken(): string | null {
    return this.accessToken;
  }

  
  private async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${this.baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken: this.refreshToken }),
    });

    if (!response.ok) {
      this.clearTokens();
      throw new Error('Failed to refresh token');
    }

    const data = await response.json();
    this.accessToken = data.accessToken;
    return data.accessToken;
  }

  private onRefreshed(token: string): void {
    this.refreshSubscribers.forEach((callback) => callback(token));
    this.refreshSubscribers = [];
  }

  private addRefreshSubscriber(callback: (token: string) => void): void {
    this.refreshSubscribers.push(callback);
  }

  
  private async fetchWithAuth<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    
    const token = this.getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let response = await fetch(`${this.baseUrl}${url}`, {
      ...options,
      headers,
    });

    
    if (response.status === 401 && this.refreshToken) {
      if (!this.isRefreshing) {
        this.isRefreshing = true;
        
        try {
          const newToken = await this.refreshAccessToken();
          this.isRefreshing = false;
          this.onRefreshed(newToken);
          
          
          headers['Authorization'] = `Bearer ${newToken}`;
          response = await fetch(`${this.baseUrl}${url}`, {
            ...options,
            headers,
          });
        } catch (error) {
          this.isRefreshing = false;
          this.clearTokens();
          
          
          if (typeof window !== 'undefined') {
            window.location.href = '/auth/login';
          }
          
          throw error;
        }
      } else {
        
        const newToken = await new Promise<string>((resolve) => {
          this.addRefreshSubscriber(resolve);
        });
        
        
        headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(`${this.baseUrl}${url}`, {
          ...options,
          headers,
        });
      }
    }

    if (!response.ok) {
      const error: ErrorResponse = await response.json();
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  
  async register(email: string, password: string): Promise<User> {
    const data: RegisterDto = { email, password };
    const response = await fetch(`${this.baseUrl}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error: ErrorResponse = await response.json();
      throw new Error(error.message || 'Registration failed');
    }

    return response.json();
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const data: LoginDto = { email, password };
    const response = await fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error: ErrorResponse = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    const authResponse: AuthResponse = await response.json();
    this.setTokens(authResponse.accessToken, authResponse.refreshToken);
    return authResponse;
  }

  async refresh(): Promise<{ accessToken: string }> {
    const newToken = await this.refreshAccessToken();
    return { accessToken: newToken };
  }

  async logout(): Promise<void> {
    try {
      await this.fetchWithAuth('/auth/logout', {
        method: 'POST',
      });
    } finally {
      this.clearTokens();
    }
  }

  // Task methods
  async getTasks(options: TaskQueryOptions = {}): Promise<PaginatedTasks> {
    const params = new URLSearchParams();
    
    if (options.page) params.append('page', options.page.toString());
    if (options.limit) params.append('limit', options.limit.toString());
    if (options.status) params.append('status', options.status);
    if (options.search) params.append('search', options.search);

    const queryString = params.toString();
    const url = `/tasks${queryString ? `?${queryString}` : ''}`;

    return this.fetchWithAuth<PaginatedTasks>(url);
  }

  async getTask(id: string): Promise<Task> {
    return this.fetchWithAuth<Task>(`/tasks/${id}`);
  }

  async createTask(data: CreateTaskDto): Promise<Task> {
    return this.fetchWithAuth<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTask(id: string, data: UpdateTaskDto): Promise<Task> {
    return this.fetchWithAuth<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteTask(id: string): Promise<void> {
    await this.fetchWithAuth<void>(`/tasks/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleTask(id: string): Promise<Task> {
    return this.fetchWithAuth<Task>(`/tasks/${id}/toggle`, {
      method: 'PATCH',
    });
  }
}


export const apiClient = new ApiClient();
