import { AuthResponse, UsuarioAuth } from '../types/api';
import { apiClient } from './apiClient';

export interface RegisterPayload {
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  ci: string;
  correo: string;
  usuario: string;
  password: string;
  telefono?: string;
  fechaNac?: string;
}

export const authService = {
  async login(correo: string, password: string): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', {
      correo,
      password,
    });
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async me(): Promise<UsuarioAuth> {
    const { data } = await apiClient.get<UsuarioAuth>('/auth/me');
    return data;
  },

  async forgotPassword(correo: string): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      '/auth/forgot-password',
      { correo },
    );
    return data;
  },

  async resetPassword(
    token: string,
    nuevaContrasena: string,
  ): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      '/auth/reset-password',
      { token, nuevaContrasena },
    );
    return data;
  },

  async updateProfile(payload: {
    nombres?: string;
    apellidoPaterno?: string;
    apellidoMaterno?: string | null;
    telefono?: string | null;
    fechaNac?: string | null;
  }): Promise<UsuarioAuth> {
    const { data } = await apiClient.patch<UsuarioAuth>('/usuarios/me', payload);
    return data;
  },
};
