export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token?: string } | undefined;
};

export type CursosStackParamList = {
  CatalogoCursos: undefined;
  CursoDetalle: { idCurso: number };
  CursoForm: { idCurso?: number } | undefined;
  CursoEstructura: { idCurso: number };
  LeccionDetalle: { idLeccion: number; canManage: boolean };
  SkillsManager: undefined;
};

export type InscripcionesStackParamList = {
  MisInscripciones: undefined;
  GestionInscripciones: undefined;
};

export type PerfilStackParamList = {
  PerfilHome: undefined;
  EditPerfil: undefined;
  AdminUsuarios: undefined;
  AdminRolesPermisos: undefined;
  GestionInscripciones: undefined;
  SkillsManager: undefined;
};

export type MainTabParamList = {
  CursosTab: undefined;
  InscripcionesTab: undefined;
  PerfilTab: undefined;
};
