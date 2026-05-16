import api from './api';
import type { LoginCredentials, RegisterData, ApiResponse, User } from '../types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ token: string; user: User }> {
    const response = await api.post<ApiResponse<{ token: string; user: User }>>(
      '/auth/login',
      credentials
    );
    return response.data.data!;
  },

  async register(data: RegisterData): Promise<{ token: string; user: User }> {
    const response = await api.post<ApiResponse<{ token: string; user: User }>>(
      '/auth/register',
      data
    );
    return response.data.data!;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  async getMe(): Promise<User> {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data.data!;
  },
};
