import {
  PaginatedResponse,
  PermisoItem,
  RolItem,
  UsuarioAdminItem,
} from '../types/api';
import { apiClient } from './apiClient';

export const adminService = {
  async listUsuarios(params?: { q?: string; estado?: string }) {
    const { data } = await apiClient.get<PaginatedResponse<UsuarioAdminItem>>(
      '/usuarios',
      { params },
    );
    return data;
  },

  async updateUsuarioEstado(idUsuario: number, estado: string) {
    const { data } = await apiClient.patch<UsuarioAdminItem>(
      `/usuarios/${idUsuario}/estado`,
      { estado },
    );
    return data;
  },

  async assignUsuarioRoles(idUsuario: number, rolesIds: number[]) {
    const { data } = await apiClient.put<UsuarioAdminItem>(
      `/usuarios/${idUsuario}/roles`,
      { rolesIds },
    );
    return data;
  },

  async listRoles() {
    const { data } = await apiClient.get<RolItem[]>('/roles');
    return data;
  },

  async createRol(payload: { nombre: string; descripcion?: string }) {
    const { data } = await apiClient.post<RolItem>('/roles', payload);
    return data;
  },

  async assignRolPermisos(idRol: number, permisosIds: number[]) {
    const { data } = await apiClient.put<RolItem>(`/roles/${idRol}/permisos`, {
      permisosIds,
    });
    return data;
  },

  async listPermisos() {
    const { data } = await apiClient.get<PermisoItem[]>('/permisos');
    return data;
  },

  async createPermiso(payload: {
    codigo: string;
    descripcion?: string;
    modulo?: string;
  }) {
    const { data } = await apiClient.post<PermisoItem>('/permisos', payload);
    return data;
  },
};
