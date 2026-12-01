import {
  ArchivoLeccionItem,
  CursoEstructuraResponse,
  CursoItem,
  InscripcionItem,
  LeccionDetalleResponse,
  PaginatedResponse,
  SkillItem,
} from '../types/api';
import { apiClient } from './apiClient';

export const academicoService = {
  async listCursos(params?: {
    q?: string;
    estado?: string;
    semestre?: number;
    idSkill?: number;
    page?: number;
  }) {
    const { data } = await apiClient.get<PaginatedResponse<CursoItem>>(
      '/cursos',
      { params },
    );
    return data;
  },

  async getCurso(idCurso: number) {
    const { data } = await apiClient.get<CursoItem>(`/cursos/${idCurso}`);
    return data;
  },

  async getCursoEstructura(idCurso: number) {
    const { data } = await apiClient.get<CursoEstructuraResponse>(
      `/cursos/${idCurso}/estructura`,
    );
    return data;
  },

  async createCurso(payload: {
    titulo: string;
    descripcion?: string;
    objetivo?: string;
    semestreRecomendado?: number;
    estado?: string;
  }) {
    const { data } = await apiClient.post<CursoItem>('/cursos', payload);
    return data;
  },

  async updateCurso(
    idCurso: number,
    payload: {
      titulo?: string;
      descripcion?: string | null;
      objetivo?: string | null;
      semestreRecomendado?: number | null;
    },
  ) {
    const { data } = await apiClient.patch<CursoItem>(
      `/cursos/${idCurso}`,
      payload,
    );
    return data;
  },

  async updateCursoEstado(idCurso: number, estado: string) {
    const { data } = await apiClient.patch<CursoItem>(
      `/cursos/${idCurso}/estado`,
      { estado },
    );
    return data;
  },

  async setCursoPrerequisitos(idCurso: number, skillsIds: number[]) {
    const { data } = await apiClient.put<CursoItem>(
      `/cursos/${idCurso}/skills-prerequisito`,
      { skillsIds },
    );
    return data;
  },

  async addCursoSkillGenera(
    idCurso: number,
    idSkill: number,
    idLeccion: number,
  ) {
    const { data } = await apiClient.post<CursoItem>(
      `/cursos/${idCurso}/skills-genera`,
      { idSkill, idLeccion },
    );
    return data;
  },

  async createModulo(
    idCurso: number,
    payload: { titulo: string; descripcion?: string; orden?: number },
  ) {
    const { data } = await apiClient.post(`/cursos/${idCurso}/modulos`, payload);
    return data;
  },

  async updateModulo(
    idModulo: number,
    payload: { titulo?: string; descripcion?: string | null; orden?: number },
  ) {
    const { data } = await apiClient.patch(`/modulos/${idModulo}`, payload);
    return data;
  },

  async deleteModulo(idModulo: number) {
    await apiClient.delete(`/modulos/${idModulo}`);
  },

  async createLeccion(
    idModulo: number,
    payload: {
      titulo: string;
      descripcion?: string;
      introduccion?: string;
      orden?: number;
    },
  ) {
    const { data } = await apiClient.post(
      `/modulos/${idModulo}/lecciones`,
      payload,
    );
    return data;
  },

  async getLeccion(idLeccion: number) {
    const { data } = await apiClient.get<LeccionDetalleResponse>(
      `/lecciones/${idLeccion}`,
    );
    return data;
  },

  async updateLeccion(
    idLeccion: number,
    payload: {
      titulo?: string;
      descripcion?: string | null;
      introduccion?: string | null;
      orden?: number;
    },
  ) {
    const { data } = await apiClient.patch(`/lecciones/${idLeccion}`, payload);
    return data;
  },

  async deleteLeccion(idLeccion: number) {
    await apiClient.delete(`/lecciones/${idLeccion}`);
  },

  async uploadPdfLeccion(
    idLeccion: number,
    params: {
      uri: string;
      name: string;
      mimeType?: string;
      titulo: string;
      descripcion?: string;
    },
  ) {
    const formData = new FormData();
    formData.append('file', {
      uri: params.uri,
      name: params.name,
      type: params.mimeType ?? 'application/pdf',
    } as unknown as Blob);
    formData.append('titulo', params.titulo);
    if (params.descripcion) {
      formData.append('descripcion', params.descripcion);
    }

    const { data } = await apiClient.post<ArchivoLeccionItem>(
      `/lecciones/${idLeccion}/archivos`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000,
      },
    );
    return data;
  },

  async getArchivoDownloadUrl(idArchivo: number) {
    const { data } = await apiClient.get<{
      idArchivo: number;
      titulo: string;
      nombreOriginal: string;
      signedUrl: string;
      expiresIn: number;
    }>(`/archivos-leccion/${idArchivo}/url-descarga`);
    return data;
  },

  async deleteArchivoLeccion(idArchivo: number) {
    await apiClient.delete(`/archivos-leccion/${idArchivo}`);
  },

  async listSkills(params?: { q?: string; estado?: string }) {
    const { data } = await apiClient.get<SkillItem[]>('/skills', { params });
    return data;
  },

  async createSkill(payload: {
    nombre: string;
    categoria?: string;
    descripcion?: string;
  }) {
    const { data } = await apiClient.post<SkillItem>('/skills', payload);
    return data;
  },

  async solicitarInscripcion(idCurso: number) {
    const { data } = await apiClient.post<InscripcionItem>(
      `/cursos/${idCurso}/inscripcion`,
    );
    return data;
  },

  async misInscripciones() {
    const { data } = await apiClient.get<InscripcionItem[]>(
      '/usuarios/me/inscripciones',
    );
    return data;
  },

  async listInscripcionesAdmin(params?: { estado?: string; idCurso?: number }) {
    const { data } = await apiClient.get<PaginatedResponse<InscripcionItem>>(
      '/inscripciones',
      { params },
    );
    return data;
  },

  async aprobarInscripcion(idInscripcion: number) {
    const { data } = await apiClient.patch<InscripcionItem>(
      `/inscripciones/${idInscripcion}/aprobar`,
    );
    return data;
  },

  async rechazarInscripcion(idInscripcion: number) {
    const { data } = await apiClient.patch<InscripcionItem>(
      `/inscripciones/${idInscripcion}/rechazar`,
    );
    return data;
  },

  async cancelarInscripcion(idInscripcion: number) {
    const { data } = await apiClient.patch<InscripcionItem>(
      `/inscripciones/${idInscripcion}/cancelar`,
    );
    return data;
  },
};
