$2b$10$03Q1TAKb10FxBq5GzsD0xucFjGaPALXhXmxjlArjLrPmrisRzx8e6$2b$10$4V9L2HTDX1l3LM0uUmP4CempQBaVNwNJ30OluonJuqXmsnDUzIzS6$2b$10$BlJ73TWvebA/lOOBkubHXOIYrBGlh19T.JA7CH1g4qzbcGEuIumDu-- ==========================================
-- SEEDER BASE: ROLES, PERMISOS, USUARIOS,
-- SKILLS, CURSOS, MODULOS, LECCIONES Y PDFs
-- ==========================================

BEGIN;

-- 1. ROLES
INSERT INTO rol (nombre, descripcion, estado)
SELECT 'Admin_Kardex', 'Administracion de usuarios, roles y registros academicos', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE nombre = 'Admin_Kardex');

INSERT INTO rol (nombre, descripcion, estado)
SELECT 'Encargado_Contenido', 'Gestion y publicacion de cursos, modulos y lecciones', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE nombre = 'Encargado_Contenido');

INSERT INTO rol (nombre, descripcion, estado)
SELECT 'Estudiante-Docente', 'Acceso a cursos, evaluaciones, progreso y comunidad', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE nombre = 'Estudiante-Docente');

INSERT INTO rol (nombre, descripcion, estado)
SELECT 'Lider_Grupo', 'Coordinacion de grupos de estudio y anuncios grupales', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE nombre = 'Lider_Grupo');

-- 2. PERMISOS
INSERT INTO permiso (codigo, descripcion, modulo, estado)
SELECT 'USUARIO_GESTIONAR', 'Registrar, modificar o suspender usuarios', 'usuarios', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM permiso WHERE codigo = 'USUARIO_GESTIONAR');

INSERT INTO permiso (codigo, descripcion, modulo, estado)
SELECT 'CURSOS_GESTION', 'Crear, modificar o eliminar cursos', 'cursos', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM permiso WHERE codigo = 'CURSOS_GESTION');

INSERT INTO permiso (codigo, descripcion, modulo, estado)
SELECT 'CONTENIDO_GESTIONAR', 'Administrar modulos, lecciones y archivos', 'contenido', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM permiso WHERE codigo = 'CONTENIDO_GESTIONAR');

INSERT INTO permiso (codigo, descripcion, modulo, estado)
SELECT 'ANUNCIO_OFICIAL_GESTION', 'Publicar, modificar o eliminar comunicados oficiales', 'comunicacion', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM permiso WHERE codigo = 'ANUNCIO_OFICIAL_GESTION');

INSERT INTO permiso (codigo, descripcion, modulo, estado)
SELECT 'GRUPO_ANUNCIO_CREAR', 'Publicar anuncios en grupos de estudio', 'grupos', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM permiso WHERE codigo = 'GRUPO_ANUNCIO_CREAR');

INSERT INTO permiso (codigo, descripcion, modulo, estado)
SELECT 'ROL_GESTIONAR', 'Crear, editar y asignar permisos a roles', 'seguridad', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM permiso WHERE codigo = 'ROL_GESTIONAR');

INSERT INTO permiso (codigo, descripcion, modulo, estado)
SELECT 'PERMISO_GESTIONAR', 'Administrar catalogo de permisos del sistema', 'seguridad', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM permiso WHERE codigo = 'PERMISO_GESTIONAR');

INSERT INTO permiso (codigo, descripcion, modulo, estado)
SELECT 'SKILL_GESTIONAR', 'Crear, editar y gestionar skills academicas', 'skills', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM permiso WHERE codigo = 'SKILL_GESTIONAR');

INSERT INTO permiso (codigo, descripcion, modulo, estado)
SELECT 'INSCRIPCION_GESTIONAR', 'Consultar, aprobar y rechazar solicitudes de inscripcion', 'inscripciones', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM permiso WHERE codigo = 'INSCRIPCION_GESTIONAR');

-- 3. ROL_PERMISO (asignacion base)
INSERT INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM rol r
CROSS JOIN permiso p
WHERE r.nombre = 'Admin_Kardex'
  AND NOT EXISTS (
    SELECT 1 FROM rol_permiso rp
    WHERE rp.id_rol = r.id_rol AND rp.id_permiso = p.id_permiso
  );

INSERT INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM rol r
JOIN permiso p ON p.codigo IN ('CURSOS_GESTION', 'CONTENIDO_GESTIONAR', 'SKILL_GESTIONAR', 'INSCRIPCION_GESTIONAR')
WHERE r.nombre = 'Encargado_Contenido'
  AND NOT EXISTS (
    SELECT 1 FROM rol_permiso rp
    WHERE rp.id_rol = r.id_rol AND rp.id_permiso = p.id_permiso
  );

INSERT INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM rol r
JOIN permiso p ON p.codigo IN ('GRUPO_ANUNCIO_CREAR')
WHERE r.nombre = 'Lider_Grupo'
  AND NOT EXISTS (
    SELECT 1 FROM rol_permiso rp
    WHERE rp.id_rol = r.id_rol AND rp.id_permiso = p.id_permiso
  );

-- 4. USUARIOS (reemplazar password_hash con hash real al configurar auth)
INSERT INTO usuario (
  nombres, apellido_paterno, apellido_materno, ci, correo, usuario, password_hash, estado
)
SELECT
  'Carlos', 'Mamani', 'Quispe', '7001001', 'admin@campussmart.edu', 'admin_demo',
  '$2b$10$REEMPLAZAR_CON_HASH_REAL_ADMIN', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuario WHERE correo = 'admin@campussmart.edu');

INSERT INTO usuario (
  nombres, apellido_paterno, apellido_materno, ci, correo, usuario, password_hash, estado
)
SELECT
  'Valeria', 'Apaza', 'Condori', '7001002', 'docente@campussmart.edu', 'docente_demo',
  '$2b$10$REEMPLAZAR_CON_HASH_REAL_DOCENTE', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuario WHERE correo = 'docente@campussmart.edu');

INSERT INTO usuario (
  nombres, apellido_paterno, apellido_materno, ci, correo, usuario, password_hash, estado
)
SELECT
  'Mateo', 'Choque', 'Flores', '7001003', 'estudiante@campussmart.edu', 'estudiante_demo',
  '$2b$10$REEMPLAZAR_CON_HASH_REAL_ESTUDIANTE', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuario WHERE correo = 'estudiante@campussmart.edu');

-- 5. USUARIO_ROL
INSERT INTO usuario_rol (id_usuario, id_rol, fecha)
SELECT u.id_usuario, r.id_rol, NOW()
FROM usuario u
JOIN rol r ON r.nombre = 'Admin_Kardex'
WHERE u.correo = 'admin@campussmart.edu'
  AND NOT EXISTS (
    SELECT 1 FROM usuario_rol ur
    WHERE ur.id_usuario = u.id_usuario AND ur.id_rol = r.id_rol
  );

INSERT INTO usuario_rol (id_usuario, id_rol, fecha)
SELECT u.id_usuario, r.id_rol, NOW()
FROM usuario u
JOIN rol r ON r.nombre = 'Encargado_Contenido'
WHERE u.correo = 'docente@campussmart.edu'
  AND NOT EXISTS (
    SELECT 1 FROM usuario_rol ur
    WHERE ur.id_usuario = u.id_usuario AND ur.id_rol = r.id_rol
  );

INSERT INTO usuario_rol (id_usuario, id_rol, fecha)
SELECT u.id_usuario, r.id_rol, NOW()
FROM usuario u
JOIN rol r ON r.nombre = 'Estudiante-Docente'
WHERE u.correo = 'estudiante@campussmart.edu'
  AND NOT EXISTS (
    SELECT 1 FROM usuario_rol ur
    WHERE ur.id_usuario = u.id_usuario AND ur.id_rol = r.id_rol
  );

-- 6. SKILLS
INSERT INTO skill (nombre, categoria, estado, descripcion)
SELECT 'Logica de Programacion', 'Programacion', 'Activo', 'Resolucion de problemas y algoritmos base'
WHERE NOT EXISTS (SELECT 1 FROM skill WHERE nombre = 'Logica de Programacion');

INSERT INTO skill (nombre, categoria, estado, descripcion)
SELECT 'Modelado de Bases de Datos', 'Bases de Datos', 'Activo', 'Diseno relacional y consultas estructuradas'
WHERE NOT EXISTS (SELECT 1 FROM skill WHERE nombre = 'Modelado de Bases de Datos');

-- 7. CURSO
INSERT INTO curso (
  titulo, descripcion, objetivo, semestre_recomendado, estado, fecha_publicacion, fecha_modificacion
)
SELECT
  'Introduccion al Desarrollo Backend',
  'Curso base para gestionar modulos, lecciones y material en PDF',
  'Comprender la estructura de cursos y recursos academicos',
  4,
  'publicado',
  NOW(),
  NOW()
WHERE NOT EXISTS (SELECT 1 FROM curso WHERE titulo = 'Introduccion al Desarrollo Backend');

-- 8. USUARIO_CURSO (creador)
INSERT INTO usuario_curso (id_usuario, id_curso, rol)
SELECT u.id_usuario, c.id_curso, 'creador'
FROM usuario u
JOIN curso c ON c.titulo = 'Introduccion al Desarrollo Backend'
WHERE u.correo = 'docente@campussmart.edu'
  AND NOT EXISTS (
    SELECT 1 FROM usuario_curso uc
    WHERE uc.id_usuario = u.id_usuario AND uc.id_curso = c.id_curso
  );

-- 9. MODULO
INSERT INTO modulo (titulo, descripcion, orden, id_curso)
SELECT 'Modulo 1: Fundamentos', 'Primer modulo introductorio del curso', 1, c.id_curso
FROM curso c
WHERE c.titulo = 'Introduccion al Desarrollo Backend'
  AND NOT EXISTS (
    SELECT 1 FROM modulo m
    WHERE m.titulo = 'Modulo 1: Fundamentos' AND m.id_curso = c.id_curso
  );

-- 10. LECCION
INSERT INTO leccion (titulo, descripcion, orden, introduccion, id_modulo)
SELECT
  'Leccion 1: Arquitectura y APIs',
  'Conceptos base de servicios REST y organizacion del backend',
  1,
  'Bienvenida a la primera leccion del modulo.',
  m.id_modulo
FROM modulo m
JOIN curso c ON c.id_curso = m.id_curso
WHERE c.titulo = 'Introduccion al Desarrollo Backend'
  AND m.titulo = 'Modulo 1: Fundamentos'
  AND NOT EXISTS (
    SELECT 1 FROM leccion l
    WHERE l.titulo = 'Leccion 1: Arquitectura y APIs' AND l.id_modulo = m.id_modulo
  );

-- 11. ARCHIVO_LECCION (ruta marcador hasta subir el PDF real a Supabase Storage)
INSERT INTO archivo_leccion (
  titulo, descripcion, nombre_original, nombre_almacenado, url_archivo, tipo, tamano, orden, estado, fecha, id_leccion
)
SELECT
  'Guia PDF Leccion 1',
  'Documento de apoyo de la leccion 1',
  'guia-leccion-1.pdf',
  'seed-guia-leccion-1.pdf',
  'seed/cursos/1/lecciones/1/guia-leccion-1.pdf',
  'application/pdf',
  102400,
  1,
  'activo',
  NOW(),
  l.id_leccion
FROM leccion l
JOIN modulo m ON m.id_modulo = l.id_modulo
JOIN curso c ON c.id_curso = m.id_curso
WHERE c.titulo = 'Introduccion al Desarrollo Backend'
  AND l.titulo = 'Leccion 1: Arquitectura y APIs'
  AND NOT EXISTS (
    SELECT 1 FROM archivo_leccion al
    WHERE al.titulo = 'Guia PDF Leccion 1' AND al.id_leccion = l.id_leccion
  );

-- 12. SKILLS DEL CURSO (prerequisito y genera)
INSERT INTO curso_skill_prerequisito (id_curso, id_skill)
SELECT c.id_curso, s.id_skill
FROM curso c
JOIN skill s ON s.nombre = 'Logica de Programacion'
WHERE c.titulo = 'Introduccion al Desarrollo Backend'
  AND NOT EXISTS (
    SELECT 1 FROM curso_skill_prerequisito csp
    WHERE csp.id_curso = c.id_curso AND csp.id_skill = s.id_skill
  );

INSERT INTO curso_skill_genera (id_curso, id_skill, id_leccion)
SELECT c.id_curso, s.id_skill, l.id_leccion
FROM curso c
JOIN modulo m ON m.id_curso = c.id_curso
JOIN leccion l ON l.id_modulo = m.id_modulo
JOIN skill s ON s.nombre = 'Modelado de Bases de Datos'
WHERE c.titulo = 'Introduccion al Desarrollo Backend'
  AND l.titulo = 'Leccion 1: Arquitectura y APIs'
  AND NOT EXISTS (
    SELECT 1 FROM curso_skill_genera csg
    WHERE csg.id_curso = c.id_curso AND csg.id_skill = s.id_skill AND csg.id_leccion = l.id_leccion
  );

COMMIT;