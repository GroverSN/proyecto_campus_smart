export interface RolSummary {
  idRol: number;
  nombre: string;
  descripcion: string | null;
}

export interface PermisoItem {
  idPermiso: number;
  codigo: string;
  descripcion: string | null;
  modulo: string | null;
  estado: string;
}

export interface RolItem extends RolSummary {
  estado: string;
  permisos: PermisoItem[];
}

export interface UsuarioAuth {
  idUsuario: number;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  ci: string;
  correo: string;
  usuario: string;
  telefono: string | null;
  fotoPerfil: string | null;
  fechaNac: string | null;
  estado: string;
  roles: string[];
  permisos: string[];
}

export interface UsuarioAdminItem {
  idUsuario: number;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  ci: string;
  correo: string;
  usuario: string;
  telefono: string | null;
  fotoPerfil: string | null;
  fechaNac: string | null;
  estado: string;
  roles: RolSummary[];
  permisos: string[];
}

export interface AuthResponse {
  accessToken: string;
  usuario: UsuarioAuth;
}

export interface SkillItem {
  idSkill: number;
  nombre: string;
  categoria: string | null;
  estado: string;
  descripcion: string | null;
}

export interface CursoResponsable {
  idUsuario: number;
  rol: 'creador' | 'colaborador';
  nombres: string;
  apellidoPaterno: string;
  correo: string;
}

export interface InscripcionSummary {
  idInscripcion: number;
  estado: string;
  fechaSolicitud: string;
  fechaAprobacion: string | null;
}

export interface CursoItem {
  idCurso: number;
  titulo: string;
  descripcion: string | null;
  objetivo: string | null;
  imagenPortada: string | null;
  semestreRecomendado: number | null;
  estado: string;
  fechaPublicacion: string | null;
  fechaModificacion: string | null;
  responsables: CursoResponsable[];
  skillsPrerequisito: Array<{
    idSkill: number;
    nombre: string;
    categoria: string | null;
  }>;
  miInscripcion: InscripcionSummary | null;
  puedeAdministrar?: boolean;
  tieneAccesoContenido?: boolean;
  skillsGenera?: Array<{
    idSkill: number;
    nombre: string;
    categoria: string | null;
    idLeccion: number;
    tituloLeccion: string;
  }>;
}

export interface ArchivoLeccionItem {
  idArchivo: number;
  titulo: string;
  descripcion: string | null;
  nombreOriginal: string | null;
  nombreAlmacenado?: string;
  tipo: string;
  tamano: number;
  orden: number;
  estado?: string;
  fecha: string | null;
  idLeccion?: number;
}

export interface LeccionEstructuraItem {
  idLeccion: number;
  titulo: string;
  descripcion: string | null;
  orden: number;
  idModulo: number;
  introduccion: string | null;
  bloqueada: boolean;
  cantidadArchivos: number;
  archivos: ArchivoLeccionItem[];
  skillsGenera: Array<{ idSkill: number; nombre: string }>;
}

export interface ModuloEstructuraItem {
  idModulo: number;
  titulo: string;
  descripcion: string | null;
  orden: number;
  idCurso: number;
  lecciones: LeccionEstructuraItem[];
}

export interface CursoEstructuraResponse {
  idCurso: number;
  titulo: string;
  estado: string;
  tieneAccesoContenido: boolean;
  motivoAcceso: string;
  puedeAdministrar: boolean;
  modulos: ModuloEstructuraItem[];
}

export interface LeccionDetalleResponse {
  idLeccion: number;
  titulo: string;
  descripcion: string | null;
  orden: number;
  introduccion: string | null;
  idModulo: number;
  modulo: {
    idModulo: number;
    titulo: string;
    idCurso: number;
    tituloCurso: string;
  };
  archivos: ArchivoLeccionItem[];
  skillsGenera: Array<{
    idSkill: number;
    nombre: string;
    categoria: string | null;
  }>;
}

export interface InscripcionItem {
  idInscripcion: number;
  fechaSolicitud: string;
  fechaAprobacion: string | null;
  estado: string;
  idUsuario: number;
  idCurso: number;
  curso?: {
    idCurso: number;
    titulo: string;
    estado: string;
    semestreRecomendado: number | null;
  };
  usuario?: {
    idUsuario: number;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string | null;
    correo: string;
    ci: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
