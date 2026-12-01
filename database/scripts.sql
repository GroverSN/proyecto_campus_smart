
-- =====================================================
-- CAMPUS SMART
-- MODELO RELACIONAL - POSTGRESQL
-- =====================================================

-- =====================================================
-- 1. USUARIOS, ROLES Y PERMISOS
-- =====================================================

CREATE TABLE usuario (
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

CREATE TABLE rol (
    id_rol BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL UNIQUE,
    descripcion TEXT,
    estado VARCHAR(20) NOT NULL DEFAULT 'activo'
);

CREATE TABLE permiso (
    id_permiso BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    modulo VARCHAR(100),
    estado VARCHAR(20) NOT NULL DEFAULT 'activo'
);

-- Relaciones intermedias de usuarios, roles y permisos

CREATE TABLE usuario_rol (
    id_usuario BIGINT NOT NULL,
    id_rol BIGINT NOT NULL,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_asignador BIGINT,

    PRIMARY KEY (id_usuario, id_rol),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_rol)
        REFERENCES rol(id_rol),

    FOREIGN KEY (id_asignador)
        REFERENCES usuario(id_usuario)
);

CREATE TABLE rol_permiso (
    id_rol BIGINT NOT NULL,
    id_permiso BIGINT NOT NULL,

    PRIMARY KEY (id_rol, id_permiso),

    FOREIGN KEY (id_rol)
        REFERENCES rol(id_rol),

    FOREIGN KEY (id_permiso)
        REFERENCES permiso(id_permiso)
);

-- Tokens de recuperación de contraseña (almacena únicamente hash SHA-256)

CREATE TABLE password_reset_token (
    id_token BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_usuario BIGINT NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expira_en TIMESTAMP NOT NULL,
    usado_en TIMESTAMP,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
);

CREATE INDEX idx_password_reset_usuario ON password_reset_token(id_usuario);

-- Lista de revocación de JWT para cierre de sesión seguro

CREATE TABLE token_revocado (
    id_revocado BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    jti VARCHAR(100) NOT NULL UNIQUE,
    id_usuario BIGINT NOT NULL,
    expira_en TIMESTAMP NOT NULL,
    revocado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
);

CREATE INDEX idx_token_revocado_expira ON token_revocado(expira_en);


-- =====================================================
-- 2. CURSOS, MODULOS Y LECCIONES
-- =====================================================

CREATE TABLE curso (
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

CREATE TABLE modulo (
    id_modulo BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    orden INTEGER NOT NULL,
    id_curso BIGINT NOT NULL,

    FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso),

    UNIQUE (id_curso, orden)
);

CREATE TABLE leccion (
    id_leccion BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    orden INTEGER NOT NULL,
    introduccion TEXT,
    id_modulo BIGINT NOT NULL,

    FOREIGN KEY (id_modulo)
        REFERENCES modulo(id_modulo),

    UNIQUE (id_modulo, orden)
);

-- Archivos PDF u otros archivos pertenecientes a una lección

CREATE TABLE archivo_leccion (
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

    FOREIGN KEY (id_leccion)
        REFERENCES leccion(id_leccion),

    CHECK (tamano >= 0),
    CHECK (orden > 0),

    UNIQUE (id_leccion, orden)
);


-- =====================================================
-- 3. USUARIOS QUE CREAN O COLABORAN EN CURSOS
-- =====================================================

CREATE TABLE usuario_curso (
    id_usuario BIGINT NOT NULL,
    id_curso BIGINT NOT NULL,
    rol VARCHAR(20) NOT NULL,

    PRIMARY KEY (id_usuario, id_curso),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso),

    CHECK (rol IN ('creador', 'colaborador'))
);


-- =====================================================
-- 4. INSCRIPCIONES
-- =====================================================

CREATE TABLE inscripcion (
    id_inscripcion BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_aprobacion TIMESTAMP,
    estado VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    id_usuario BIGINT NOT NULL,
    id_curso BIGINT NOT NULL,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso),

    UNIQUE (id_usuario, id_curso)
);


-- =====================================================
-- 5. RECURSOS EDUCATIVOS
-- =====================================================

CREATE TABLE recurso_educativo (
    id_recurso BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    url_archivo TEXT NOT NULL,
    nombre_archivo VARCHAR(255) NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado_revision VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    id_usuario BIGINT NOT NULL,
    id_curso BIGINT NOT NULL,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso)
);


-- =====================================================
-- 6. EVALUACIONES, PREGUNTAS Y OPCIONES
-- =====================================================

CREATE TABLE evaluacion (
    id_evaluacion BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    instrucciones TEXT,
    tiempo_limite INTEGER,
    puntaje_maximo NUMERIC(8,2) NOT NULL,
    nota_minima NUMERIC(8,2) NOT NULL,
    fecha_publicacion TIMESTAMP,
    id_curso BIGINT NOT NULL,

    FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso),

    CHECK (tiempo_limite IS NULL OR tiempo_limite > 0),
    CHECK (puntaje_maximo >= 0),
    CHECK (nota_minima >= 0),
    CHECK (nota_minima <= puntaje_maximo)
);

CREATE TABLE pregunta (
    id_pregunta BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    enunciado TEXT NOT NULL,
    tipo_pregunta VARCHAR(50) NOT NULL,
    respuesta TEXT,
    explicacion TEXT,
    id_evaluacion BIGINT NOT NULL,

    FOREIGN KEY (id_evaluacion)
        REFERENCES evaluacion(id_evaluacion)
);

CREATE TABLE opcion (
    id_opcion BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    texto TEXT NOT NULL,
    es_correcta BOOLEAN NOT NULL DEFAULT FALSE,
    orden INTEGER NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'activo',
    id_pregunta BIGINT NOT NULL,

    FOREIGN KEY (id_pregunta)
        REFERENCES pregunta(id_pregunta),

    UNIQUE (id_pregunta, orden)
);


-- =====================================================
-- 7. GRUPOS DE ESTUDIO
-- =====================================================

CREATE TABLE grupo_estudio (
    id_grupo BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    estado VARCHAR(30) NOT NULL DEFAULT 'activo'
);

CREATE TABLE usuario_grupo (
    id_usuario BIGINT NOT NULL,
    id_grupo BIGINT NOT NULL,

    PRIMARY KEY (id_usuario, id_grupo),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_grupo)
        REFERENCES grupo_estudio(id_grupo)
);


-- =====================================================
-- 8. PUBLICACIONES Y REACCIONES
-- =====================================================

CREATE TABLE publicacion (
    id_publicacion BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    descripcion TEXT NOT NULL,
    url_imagen TEXT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(30) NOT NULL DEFAULT 'publicada',
    id_usuario BIGINT NOT NULL,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
);

CREATE TABLE reaccion_p (
    id_reaccion BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tipo VARCHAR(10) NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    id_publicacion BIGINT NOT NULL,
    id_usuario BIGINT NOT NULL,

    FOREIGN KEY (id_publicacion)
        REFERENCES publicacion(id_publicacion),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    CHECK (tipo IN ('like', 'dislike')),

    UNIQUE (id_publicacion, id_usuario)
);


-- =====================================================
-- 9. PROGRESO Y ACTIVIDAD DIARIA
-- =====================================================

CREATE TABLE progreso (
    id_progreso BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lecciones_completadas INTEGER NOT NULL DEFAULT 0,
    total_lecciones INTEGER NOT NULL DEFAULT 0,
    porcentaje NUMERIC(5,2) NOT NULL DEFAULT 0,
    id_usuario BIGINT NOT NULL,
    id_curso BIGINT NOT NULL,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso),

    CHECK (lecciones_completadas >= 0),
    CHECK (total_lecciones >= 0),
    CHECK (lecciones_completadas <= total_lecciones),
    CHECK (porcentaje BETWEEN 0 AND 100),

    UNIQUE (id_usuario, id_curso)
);

CREATE TABLE actividad_diaria (
    id_usuario BIGINT NOT NULL,
    fecha DATE NOT NULL,
    id_leccion BIGINT,

    PRIMARY KEY (id_usuario, fecha),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_leccion)
        REFERENCES leccion(id_leccion)
);


-- =====================================================
-- 10. SKILLS Y PRERREQUISITOS
-- =====================================================

CREATE TABLE skill (
    id_skill BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(100),
    estado VARCHAR(30) NOT NULL DEFAULT 'activo',
    descripcion TEXT
);

CREATE TABLE curso_skill_prerequisito (
    id_curso BIGINT NOT NULL,
    id_skill BIGINT NOT NULL,

    PRIMARY KEY (id_curso, id_skill),

    FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso),

    FOREIGN KEY (id_skill)
        REFERENCES skill(id_skill)
);

CREATE TABLE curso_skill_genera (
    id_curso BIGINT NOT NULL,
    id_skill BIGINT NOT NULL,
    id_leccion BIGINT NOT NULL,

    PRIMARY KEY (id_curso, id_skill, id_leccion),

    FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso),

    FOREIGN KEY (id_skill)
        REFERENCES skill(id_skill),

    FOREIGN KEY (id_leccion)
        REFERENCES leccion(id_leccion)
);

CREATE TABLE pregunta_skill (
    id_pregunta BIGINT NOT NULL,
    id_skill BIGINT NOT NULL,

    PRIMARY KEY (id_pregunta, id_skill),

    FOREIGN KEY (id_pregunta)
        REFERENCES pregunta(id_pregunta),

    FOREIGN KEY (id_skill)
        REFERENCES skill(id_skill)
);


-- =====================================================
-- 11. RESPUESTAS DE IA Y DOMINIO DE SKILLS
-- =====================================================

CREATE TABLE respuesta_ia (
    id_respuesta_ia BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tipo_respuesta VARCHAR(50) NOT NULL,
    contenido TEXT NOT NULL,
    proveedor VARCHAR(100),
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE dominio_skill (
    id_dominio_skill BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nivel_dominio VARCHAR(50),
    porcentaje NUMERIC(5,2) NOT NULL DEFAULT 0,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    id_respuesta_ia BIGINT,
    id_usuario BIGINT NOT NULL,

    FOREIGN KEY (id_respuesta_ia)
        REFERENCES respuesta_ia(id_respuesta_ia),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    CHECK (porcentaje BETWEEN 0 AND 100)
);

CREATE TABLE skill_dominio_skill (
    id_skill BIGINT NOT NULL,
    id_dominio_skill BIGINT NOT NULL,

    PRIMARY KEY (id_skill, id_dominio_skill),

    FOREIGN KEY (id_skill)
        REFERENCES skill(id_skill),

    FOREIGN KEY (id_dominio_skill)
        REFERENCES dominio_skill(id_dominio_skill)
);


-- =====================================================
-- 12. ROADMAP Y DETALLE DE RUTA
-- =====================================================

CREATE TABLE roadmap (
    id_ruta BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    fecha_generacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_inicio DATE,
    fecha_fin DATE,
    estado VARCHAR(30) NOT NULL DEFAULT 'activo',
    id_usuario BIGINT NOT NULL,
    id_curso BIGINT NOT NULL,
    id_evaluacion BIGINT,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso),

    FOREIGN KEY (id_evaluacion)
        REFERENCES evaluacion(id_evaluacion),

    CHECK (fecha_fin IS NULL OR fecha_inicio IS NULL
           OR fecha_fin >= fecha_inicio)
);

CREATE TABLE detalle_ruta (
    id_detalle_ruta BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    orden INTEGER NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    obligatorio BOOLEAN NOT NULL DEFAULT TRUE,
    id_ruta BIGINT NOT NULL,
    id_modulo BIGINT,
    id_leccion BIGINT,

    FOREIGN KEY (id_ruta)
        REFERENCES roadmap(id_ruta),

    FOREIGN KEY (id_modulo)
        REFERENCES modulo(id_modulo),

    FOREIGN KEY (id_leccion)
        REFERENCES leccion(id_leccion),

    CHECK (
        (id_modulo IS NOT NULL AND id_leccion IS NULL)
        OR
        (id_modulo IS NULL AND id_leccion IS NOT NULL)
    ),

    CHECK (orden > 0),

    UNIQUE (id_ruta, orden)
);


-- =====================================================
-- 13. RESPUESTAS DE EVALUACION POR USUARIO
-- =====================================================

CREATE TABLE respuesta_evaluacion_usuario (
    id_respuesta_ia BIGINT NOT NULL,
    id_evaluacion BIGINT NOT NULL,
    id_usuario BIGINT NOT NULL,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (
        id_respuesta_ia,
        id_evaluacion,
        id_usuario,
        fecha
    ),

    FOREIGN KEY (id_respuesta_ia)
        REFERENCES respuesta_ia(id_respuesta_ia),

    FOREIGN KEY (id_evaluacion)
        REFERENCES evaluacion(id_evaluacion),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
);


-- =====================================================
-- FIN DEL MODELO RELACIONAL
-- =====================================================
