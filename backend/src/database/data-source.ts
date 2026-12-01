/// <reference path="../types/pg.d.ts" />
import 'dotenv/config';
import { types } from 'pg';
import { DataSource } from 'typeorm';

// OID 20 = int8 / bigint en PostgreSQL -> devolver como number en JS
types.setTypeParser(20, (val: string) => parseInt(val, 10));
import { Usuario } from '../modules/usuarios/entities/usuario.entity';
import { Rol } from '../modules/roles/entities/rol.entity';
import { Permiso } from '../modules/permisos/entities/permiso.entity';
import { UsuarioRol } from '../modules/usuarios/entities/usuario-rol.entity';
import { RolPermiso } from '../modules/roles/entities/rol-permiso.entity';
import { PasswordResetToken } from '../modules/auth/entities/password-reset-token.entity';
import { TokenRevocado } from '../modules/auth/entities/token-revocado.entity';
import { Curso } from '../modules/cursos/entities/curso.entity';
import { UsuarioCurso } from '../modules/cursos/entities/usuario-curso.entity';
import { Modulo } from '../modules/modulos/entities/modulo.entity';
import { Leccion } from '../modules/lecciones/entities/leccion.entity';
import { ArchivoLeccion } from '../modules/archivos-leccion/entities/archivo-leccion.entity';
import { Skill } from '../modules/skills/entities/skill.entity';
import { CursoSkillPrerequisito } from '../modules/skills/entities/curso-skill-prerequisito.entity';
import { CursoSkillGenera } from '../modules/skills/entities/curso-skill-genera.entity';
import { Inscripcion } from '../modules/inscripciones/entities/inscripcion.entity';

export const APP_ENTITIES = [
  Usuario,
  Rol,
  Permiso,
  UsuarioRol,
  RolPermiso,
  PasswordResetToken,
  TokenRevocado,
  Curso,
  UsuarioCurso,
  Modulo,
  Leccion,
  ArchivoLeccion,
  Skill,
  CursoSkillPrerequisito,
  CursoSkillGenera,
  Inscripcion,
];

export const AppDataSource = new DataSource({
  type: 'postgres',
  url:
    process.env.DATABASE_URL ??
    'postgresql://campus_smart_user:cambia_esta_clave_postgres@localhost:5432/campus_smart',
  entities: APP_ENTITIES,
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});
