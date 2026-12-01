import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS usuario (
        id_usuario BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        nombres VARCHAR(100) NOT NULL,
        apellido_paterno VARCHAR(80) NOT NULL,
        apellido_materno VARCHAR(80),
        ci VARCHAR(30) NOT NULL UNIQUE,
        correo VARCHAR(150) NOT NULL UNIQUE,
        usuario VARCHAR(50) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        telefono VARCHAR(25),
        foto_perfil TEXT,
        fecha_nac DATE,
        estado VARCHAR(20) NOT NULL DEFAULT 'activo'
      );

      CREATE TABLE IF NOT EXISTS rol (
        id_rol BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        nombre VARCHAR(60) NOT NULL UNIQUE,
        descripcion TEXT,
        estado VARCHAR(20) NOT NULL DEFAULT 'activo'
      );

      CREATE TABLE IF NOT EXISTS permiso (
        id_permiso BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        codigo VARCHAR(100) NOT NULL UNIQUE,
        descripcion TEXT,
        modulo VARCHAR(100),
        estado VARCHAR(20) NOT NULL DEFAULT 'activo'
      );

      CREATE TABLE IF NOT EXISTS usuario_rol (
        id_usuario BIGINT NOT NULL,
        id_rol BIGINT NOT NULL,
        fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        id_asignador BIGINT,
        PRIMARY KEY (id_usuario, id_rol),
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),
        FOREIGN KEY (id_rol) REFERENCES rol(id_rol),
        FOREIGN KEY (id_asignador) REFERENCES usuario(id_usuario)
      );

      CREATE TABLE IF NOT EXISTS rol_permiso (
        id_rol BIGINT NOT NULL,
        id_permiso BIGINT NOT NULL,
        PRIMARY KEY (id_rol, id_permiso),
        FOREIGN KEY (id_rol) REFERENCES rol(id_rol),
        FOREIGN KEY (id_permiso) REFERENCES permiso(id_permiso)
      );

      CREATE TABLE IF NOT EXISTS password_reset_token (
        id_token BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        id_usuario BIGINT NOT NULL,
        token_hash VARCHAR(255) NOT NULL UNIQUE,
        expira_en TIMESTAMP NOT NULL,
        usado_en TIMESTAMP,
        creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
      );

      CREATE INDEX IF NOT EXISTS idx_password_reset_usuario
        ON password_reset_token(id_usuario);

      CREATE TABLE IF NOT EXISTS token_revocado (
        id_revocado BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        jti VARCHAR(100) NOT NULL UNIQUE,
        id_usuario BIGINT NOT NULL,
        expira_en TIMESTAMP NOT NULL,
        revocado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
      );

      CREATE INDEX IF NOT EXISTS idx_token_revocado_expira
        ON token_revocado(expira_en);

      CREATE TABLE IF NOT EXISTS curso (
        id_curso BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        titulo VARCHAR(200) NOT NULL,
        descripcion TEXT,
        objetivo TEXT,
        imagen_portada TEXT,
        semestre_recomendado SMALLINT,
        estado VARCHAR(30) NOT NULL DEFAULT 'borrador',
        fecha_publicacion TIMESTAMP,
        fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS modulo (
        id_modulo BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        titulo VARCHAR(200) NOT NULL,
        descripcion TEXT,
        orden INTEGER NOT NULL,
        id_curso BIGINT NOT NULL,
        FOREIGN KEY (id_curso) REFERENCES curso(id_curso),
        UNIQUE (id_curso, orden)
      );

      CREATE TABLE IF NOT EXISTS leccion (
        id_leccion BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        titulo VARCHAR(200) NOT NULL,
        descripcion TEXT,
        orden INTEGER NOT NULL,
        introduccion TEXT,
        id_modulo BIGINT NOT NULL,
        FOREIGN KEY (id_modulo) REFERENCES modulo(id_modulo),
        UNIQUE (id_modulo, orden)
      );

      CREATE TABLE IF NOT EXISTS archivo_leccion (
        id_archivo BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        titulo VARCHAR(200) NOT NULL,
        descripcion TEXT,
        nombre_original VARCHAR(255),
        nombre_almacenado VARCHAR(255) NOT NULL,
        url_archivo TEXT NOT NULL,
        tipo VARCHAR(50) NOT NULL,
        tamano BIGINT NOT NULL,
        orden INTEGER NOT NULL,
        estado VARCHAR(20) NOT NULL DEFAULT 'activo',
        fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        id_leccion BIGINT NOT NULL,
        FOREIGN KEY (id_leccion) REFERENCES leccion(id_leccion),
        CHECK (tamano >= 0),
        CHECK (orden > 0),
        UNIQUE (id_leccion, orden)
      );

      ALTER TABLE archivo_leccion
        ADD COLUMN IF NOT EXISTS nombre_original VARCHAR(255);

      ALTER TABLE archivo_leccion
        ADD COLUMN IF NOT EXISTS estado VARCHAR(20) NOT NULL DEFAULT 'activo';

      CREATE TABLE IF NOT EXISTS usuario_curso (
        id_usuario BIGINT NOT NULL,
        id_curso BIGINT NOT NULL,
        rol VARCHAR(20) NOT NULL,
        PRIMARY KEY (id_usuario, id_curso),
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),
        FOREIGN KEY (id_curso) REFERENCES curso(id_curso),
        CHECK (rol IN ('creador', 'colaborador'))
      );

      CREATE TABLE IF NOT EXISTS inscripcion (
        id_inscripcion BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_aprobacion TIMESTAMP,
        estado VARCHAR(30) NOT NULL DEFAULT 'pendiente',
        id_usuario BIGINT NOT NULL,
        id_curso BIGINT NOT NULL,
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),
        FOREIGN KEY (id_curso) REFERENCES curso(id_curso),
        UNIQUE (id_usuario, id_curso)
      );

      CREATE TABLE IF NOT EXISTS skill (
        id_skill BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        nombre VARCHAR(150) NOT NULL,
        categoria VARCHAR(100),
        estado VARCHAR(30) NOT NULL DEFAULT 'activo',
        descripcion TEXT
      );

      CREATE TABLE IF NOT EXISTS curso_skill_prerequisito (
        id_curso BIGINT NOT NULL,
        id_skill BIGINT NOT NULL,
        PRIMARY KEY (id_curso, id_skill),
        FOREIGN KEY (id_curso) REFERENCES curso(id_curso),
        FOREIGN KEY (id_skill) REFERENCES skill(id_skill)
      );

      CREATE TABLE IF NOT EXISTS curso_skill_genera (
        id_curso BIGINT NOT NULL,
        id_skill BIGINT NOT NULL,
        id_leccion BIGINT NOT NULL,
        PRIMARY KEY (id_curso, id_skill, id_leccion),
        FOREIGN KEY (id_curso) REFERENCES curso(id_curso),
        FOREIGN KEY (id_skill) REFERENCES skill(id_skill),
        FOREIGN KEY (id_leccion) REFERENCES leccion(id_leccion)
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS token_revocado;
      DROP TABLE IF EXISTS password_reset_token;
    `);
  }
}
