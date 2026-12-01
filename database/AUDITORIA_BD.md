# Auditoría y Diagnóstico de Base de Datos — Campus Smart (Fase 0)

## 1. Inventario de archivos en `database/`
- `database/Modelo-Relacional.md`: Modelo conceptual/relacional resumido (28 entidades/relaciones).
- `database/scripts.dbml`: Definición DBML completa (28 tablas y sus llaves foráneas).
- `database/scripts.sql`: DDL PostgreSQL (28 tablas con restricciones `CHECK`, `UNIQUE` y `FOREIGN KEY`).
- `database/inserts.sql`: Script seeder idempotente (`WHERE NOT EXISTS`) con datos iniciales.

---

## 2. Clasificación de tablas por alcance

### Persona 1 — Usuarios, seguridad y administración de acceso (Implementar en Etapa 1)
- `usuario`
- `rol`
- `permiso`
- `usuario_rol`
- `rol_permiso`
- **Adiciones necesarias documentadas:**
  - `password_reset_token`: Persistencia segura (hash SHA-256) de tokens de recuperación de contraseña, de un solo uso y con expiración.
  - `token_revocado`: Lista de revocación de JWT (`jti`) para soportar cierre de sesión (`POST /auth/logout`) invalidando el token en el servidor.

### Persona 2 — Cursos, contenido académico, PDFs, skills e inscripciones (Implementar en Etapa 1)
- `curso`
- `modulo`
- `leccion`
- `archivo_leccion`
- `usuario_curso`
- `skill`
- `curso_skill_prerequisito`
- `curso_skill_genera`
- `inscripcion`

### Personas 3, 4 y 5 — Módulos futuros (NO implementar en Etapa 1; conservar intactos en BD)
- `recurso_educativo`
- `evaluacion`, `pregunta`, `opcion`, `pregunta_skill`
- `grupo_estudio`, `usuario_grupo`
- `publicacion`, `reaccion_p`
- `progreso`, `actividad_diaria`
- `respuesta_ia`, `dominio_skill`, `skill_dominio_skill`, `respuesta_evaluacion_usuario`
- `roadmap`, `detalle_ruta`

---

## 3. Análisis `usuario_curso` vs `inscripcion` (Sin redundancia)
Se verificó que **no existe redundancia** entre `usuario_curso` e `inscripcion`:
- `usuario_curso` modela la autoría y colaboración docente sobre un curso (`rol IN ('creador', 'colaborador')`). Define quién puede editar el curso, sus módulos, lecciones y archivos.
- `inscripcion` modela la solicitud y estado de matrícula de un estudiante en un curso (`estado`: `'pendiente'`, `'aprobada'`, `'rechazada'`, `'cancelada'`), con restricción `UNIQUE (id_usuario, id_curso)`. Define el acceso de lectura al contenido restringido del curso.

Por lo tanto, ambos conceptos permanecen separados y sin duplicación de mecanismos.

---

## 4. Discrepancias encontradas y correcciones aplicadas

1. **Columna `tamano` omitida en `database/inserts.sql` (`archivo_leccion`) [CRÍTICO]:**
   - En `scripts.sql`, `archivo_leccion.tamano` es `BIGINT NOT NULL` sin valor `DEFAULT`.
   - En `inserts.sql`, el `INSERT INTO archivo_leccion` omitía `tamano`, provocando un fallo de restricción `NOT NULL` al inicializar PostgreSQL.
   - **Corrección:** Se agrega la columna `tamano` con un valor entero positivo en el `INSERT` de `inserts.sql`.

2. **Metadatos faltantes en `archivo_leccion` para Supabase Storage:**
   - Las especificaciones requieren registrar el nombre original del archivo y su estado.
   - En `Modelo-Relacional.md` figura `tamaño` (con `ñ`), mientras `scripts.sql` y `scripts.dbml` usan `tamano` (correcto para SQL portable).
   - **Corrección (aditiva, no destructiva):** Se agregan `nombre_original VARCHAR(255)` y `estado VARCHAR(20) NOT NULL DEFAULT 'activo'` a `archivo_leccion` en `scripts.sql`, `scripts.dbml`, `Modelo-Relacional.md` y migraciones TypeORM. `url_archivo` almacena la ruta/clave del objeto dentro del bucket privado de Supabase Storage (nunca una URL pública permanente ni binarios).

3. **Falta de persistencia para recuperación de contraseña y cierre de sesión:**
   - El modelo original no contemplaba tabla para tokens de recuperación ni revocación de sesión.
   - **Corrección (aditiva):** Se agregan `password_reset_token` (almacena `token_hash`, `expira_en`, `usado_en`, `creado_en`, FK a `usuario`) y `token_revocado` (`jti`, `id_usuario`, `expira_en`, `revocado_en`) en `scripts.sql`, `scripts.dbml`, `Modelo-Relacional.md` y migraciones TypeORM.

4. **Inconsistencia de mayúsculas/minúsculas en `estado`:**
   - `scripts.sql` usa `DEFAULT 'activo'` (minúscula), mientras `inserts.sql` inserta `'Activo'` (capitalizado) en `rol`, `permiso`, `usuario` y `skill`.
   - **Corrección:** Se mantiene compatibilidad en el backend validando estados de forma insensible a mayúsculas (`LOWER(estado)`) y normalizando nuevos registros en minúscula (`'activo'`, `'inactivo'`, `'suspendido'`, `'borrador'`, `'publicado'`, `'archivado'`, `'pendiente'`, `'aprobada'`, `'rechazada'`, `'cancelada'`).

5. **Hashes de contraseña marcador en `inserts.sql`:**
   - `inserts.sql` contenía cadenas de texto marcador (`$2b$10$REEMPLAZAR_CON_HASH_REAL_*`).
   - **Corrección:** Se sustituyen por hashes bcrypt válidos y se provee un seeder idempotente en TypeORM (`npm run seed`) configurable mediante variables de entorno en `.env`.

6. **Discrepancias menores en `Modelo-Relacional.md` (módulos futuros):**
   - `PROGRESO` y `DOMINIO_SKILL` omitían `idUsuario FK` en el Markdown resumido aunque sí están en `scripts.sql` y `scripts.dbml`.
   - `REACCION_P` tenía un error tipográfico (`REACCINO_P`) en el Markdown.
   - Se documenta y se alinea `Modelo-Relacional.md` con `scripts.sql` sin alterar la estructura de módulos futuros.
