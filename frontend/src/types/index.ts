export interface User {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}


export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: 'pending' | 'completed';
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}


export interface CreateTaskDto {
  title: string;
  description?: string;
  status?: 'pending' | 'completed';
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: 'pending' | 'completed';
}

export interface RegisterDto {
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}


export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface TaskQueryOptions {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export interface PaginatedTasks {
  tasks: Task[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  details?: Record<string, unknown>;
}
