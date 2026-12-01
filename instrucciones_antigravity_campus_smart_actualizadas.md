# INSTRUCCIONES PARA ANTIGRAVITY — CAMPUS SMART

## 1. Objetivo general

Desarrolla **Campus Smart**, una aplicación móvil académica para estudiantes universitarios. El proyecto debe construirse de forma incremental, priorizando la base de datos existente y respetando el modelo relacional del proyecto.

**En esta primera etapa implementa únicamente los módulos de la Persona 1 y la Persona 2:**

- **Persona 1:** Gestión de usuarios, autenticación, seguridad y administración de acceso.
- **Persona 2:** Gestión de cursos, estructura académica, archivos PDF de las lecciones, skills y prerrequisitos, e inscripciones y acceso a cursos.

Los demás módulos deben quedar documentados y considerados en la arquitectura, pero **no deben implementarse todavía**. No adelantes endpoints, tablas, pantallas ni lógica de negocio de las Personas 3, 4 y 5, salvo interfaces o decisiones técnicas estrictamente necesarias para no bloquear la arquitectura futura.

La primera versión debe permitir:
1. Registrar e iniciar sesión con correo electrónico y contraseña.
2. Recuperar la contraseña mediante correo electrónico.
3. Administrar usuarios, roles y permisos.
4. Consultar, crear y administrar cursos.
5. Administrar módulos y lecciones de cada curso.
6. Adjuntar y consultar archivos PDF asociados a las lecciones.
7. Administrar skills y sus relaciones según el modelo existente.
8. Solicitar, aprobar, rechazar y cancelar inscripciones.
9. Restringir el acceso al contenido académico según el estado de inscripción y las reglas del curso.

---

## 2. Regla principal: la base de datos es la prioridad

En la raíz del proyecto **ya existe la carpeta `database/`**. No la elimines, no la reemplaces y no crees otra base de datos paralela.

Archivos existentes:
- `database/scripts.sql`: definición actual de tablas y estructura SQL.
- `database/inserts.sql`: datos iniciales y seeders SQL.
- Un archivo Markdown (`.md`) que contiene el modelo relacional.

### Antes de programar

1. Inspecciona toda la carpeta `database/`.
2. Localiza y lee el archivo Markdown del modelo relacional.
3. Lee completamente `scripts.sql` e `inserts.sql`.
4. Compara el modelo relacional con el SQL: identifica tablas, columnas, tipos, claves primarias, claves foráneas, restricciones, índices y relaciones.
5. Elabora una lista breve de inconsistencias, faltantes o contradicciones entre el modelo y los scripts.
6. Determina qué tablas corresponden a Persona 1 y Persona 2.
7. Presenta un resumen de lo encontrado y un plan de implementación antes de realizar cambios destructivos.

### Cómo debes tratar el esquema

- El modelo relacional y los scripts existentes son la referencia inicial del proyecto.
- **No inventes un esquema nuevo** ni reemplaces el diseño sin justificarlo.
- Puedes corregir, ampliar o normalizar la base de datos cuando sea necesario para implementar correctamente los módulos.
- Si modificas el esquema, actualiza de forma coherente el modelo relacional Markdown, `database/scripts.sql`, `database/inserts.sql` cuando corresponda, las migraciones TypeORM y las entidades/relaciones del backend.
- Evita mantener definiciones contradictorias de una misma tabla en diferentes archivos.
- No elimines tablas, columnas o datos existentes sin explicar el motivo y comprobar que no se rompan relaciones o funcionalidades.
- No uses `synchronize: true` de TypeORM en entornos compartidos o de producción. Utiliza migraciones versionadas.
- Las migraciones deben poder ejecutarse en orden y permitir que otro integrante reproduzca la estructura de la base de datos.
- No dupliques una tabla existente con otro nombre para resolver un problema.
- Conserva los nombres de tablas y columnas definidos en el modelo siempre que sea razonable. Configura explícitamente los nombres en TypeORM cuando sea necesario.
- Los seeders iniciales deben controlar duplicados y ser repetibles.
- No guardes contraseñas en texto plano.

### Fuente de verdad y discrepancias

Si el modelo Markdown y `scripts.sql` no coinciden, documenta la diferencia y propone una corrección. No elijas arbitrariamente uno ni continúes como si fueran iguales. Prioriza preservar la intención del modelo relacional y confirma los cambios estructurales importantes antes de aplicarlos.

---

## 3. Arquitectura del sistema

Utiliza una arquitectura cliente-servidor modular:

```text
React Native + Expo + TypeScript
              |
          API REST
        HTTP / JSON
              |
      NestJS + TypeScript
       /       |        \
  TypeORM   Supabase    SMTP
     |       Storage   correo
 PostgreSQL    PDFs
   Docker
```

Principios:
- API REST con JSON.
- Backend modular con NestJS.
- Separación entre Controller, Service, DTO, Entity y módulos.
- El frontend nunca se conecta directamente a PostgreSQL.
- Las reglas de negocio, permisos y validaciones importantes se ejecutan en el backend.
- PostgreSQL persiste los datos relacionales.
- Los PDF se almacenan en Supabase Storage; PostgreSQL guarda sus metadatos y la referencia al objeto.
- No incluyas secretos en la aplicación móvil.
- Usa variables de entorno.
- Prepara la arquitectura para agregar los módulos futuros sin reescribir los iniciales.

---

## 4. Tecnologías obligatorias

### Frontend móvil
- React Native.
- Expo.
- TypeScript.
- React Navigation.
- Axios para consumir la API REST.
- React Hook Form para formularios.
- Zod para validación cuando sea conveniente.
- Context API para sesión/autenticación; puedes usar Zustand si realmente aporta valor.
- `expo-secure-store` para tokens sensibles.
- `@react-native-async-storage/async-storage` solo para datos no sensibles cuando corresponda.
- Iconos con `@expo/vector-icons` o Lucide para React Native, verificando compatibilidad con Expo.
- Componentes reutilizables para botones, inputs, tarjetas, loaders, errores, diálogos y modales.

No utilices HTML, CSS web ni componentes de React DOM. Toda la interfaz debe ser nativa de React Native.

### Backend
- Node.js LTS compatible con las dependencias.
- NestJS.
- TypeScript.
- PostgreSQL.
- TypeORM.
- `@nestjs/config`.
- `@nestjs/jwt` y Passport/JWT.
- `bcrypt` o `bcryptjs` para hashing seguro.
- `class-validator` y `class-transformer`.
- `@nestjs/swagger`.
- Nodemailer para recuperación de contraseña por correo.
- SDK oficial de Supabase para Storage desde el backend.
- Jest y Supertest para pruebas.

### Base de datos y herramientas
- PostgreSQL.
- Docker Compose.
- DBeaver.
- Migraciones TypeORM.
- Git.

No cambies a Prisma, MongoDB, Firebase ni otro ORM. La tecnología definida es **PostgreSQL + TypeORM**.

---

## 5. Estructura de carpetas

Actualmente existe `database/`. Mantén su contenido y crea las demás carpetas en la raíz.

```text
campus-smart/
├── database/
│   ├── scripts.sql
│   ├── inserts.sql
│   └── modelo-relacional.md
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── common/
│   │   │   ├── decorators/
│   │   │   ├── guards/
│   │   │   ├── filters/
│   │   │   ├── interceptors/
│   │   │   └── pipes/
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   └── seeders/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── usuarios/
│   │   │   ├── roles/
│   │   │   ├── permisos/
│   │   │   ├── cursos/
│   │   │   ├── modulos/
│   │   │   ├── lecciones/
│   │   │   ├── archivos-leccion/
│   │   │   ├── skills/
│   │   │   └── inscripciones/
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── navigation/
│   │   ├── screens/
│   │   │   ├── auth/
│   │   │   ├── perfil/
│   │   │   ├── usuarios/
│   │   │   ├── cursos/
│   │   │   ├── modulos/
│   │   │   ├── lecciones/
│   │   │   └── inscripciones/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── theme/
│   │   ├── types/
│   │   └── utils/
│   ├── app.json
│   ├── .env.example
│   └── package.json
├── docker-compose.yml
├── .gitignore
└── README.md
```

Puedes adaptar la estructura si una decisión técnica lo justifica, pero conserva la separación `backend/`, `frontend/` y `database/`. No muevas ni renombres archivos existentes de `database/` sin necesidad.

---

## 6. Alcance funcional completo del proyecto

Estos son los diez módulos funcionales previstos. Debes conocerlos para diseñar una arquitectura coherente, pero en esta primera etapa **solo implementarás los módulos 1 y 2**.

### Módulo 1. Gestión de usuarios y seguridad
- Registro e inicio de sesión.
- Autenticación y cierre de sesión.
- Hash de contraseñas.
- Recuperación y restablecimiento de contraseñas por correo.
- Gestión de perfiles y estados de usuario.
- Roles y permisos.
- Asignación de roles a usuarios.
- Asignación de permisos a roles.
- Guards y autorización en endpoints.
- Administración de usuarios, roles y permisos.

### Módulo 2. Gestión de cursos y contenido académico
- Gestión de cursos.
- Unidades o módulos.
- Lecciones y temas.
- Actividades y materiales que formen parte del contenido académico, según el modelo relacional.
- Archivos PDF asociados a cada lección.
- Skills.
- Skills requeridas, desarrolladas y prerrequisitos.
- Orden, publicación, edición y estado del contenido.

### Módulo 3. Inscripciones y acceso a cursos
- Solicitud de inscripción.
- Aprobación, rechazo y cancelación.
- Estado de inscripción.
- Control de acceso según inscripción y política del curso.

### Módulo 4. Evaluaciones y diagnósticos
- Evaluaciones y diagnósticos.
- Preguntas y opciones.
- Respuestas e intentos.
- Corrección automática y revisión manual.
- Resultados por evaluación y por skill.

### Módulo 5. Aprendizaje personalizado e IA
- Análisis de resultados mediante proveedor externo de IA.
- Recomendaciones y adaptación del aprendizaje.
- Rutas personalizadas.
- Persistencia y seguimiento de roadmaps.
- La IA recomienda cómo recorrer contenido existente; no crea ni modifica el contenido académico oficial.

### Módulo 6. Seguimiento del aprendizaje y gamificación
- Progreso.
- Actividades completadas.
- Rachas.
- Estadísticas.
- Logros e insignias.

### Módulo 7. Gestión de apuntes y recursos educativos
- Publicación de recursos y apuntes.
- Archivos.
- Clasificación.
- Revisión, aprobación y rechazo.

### Módulo 8. Interacción y comunidad académica
- Publicaciones.
- Comentarios y respuestas.
- Likes/dislikes y valoraciones.
- Reportes de contenido y moderación.

### Módulo 9. Grupos de estudio
- Grupos.
- Líderes e integrantes.
- Actividades grupales.
- Anuncios y publicaciones grupales.

### Módulo 10. Comunicados oficiales, notificaciones, administración y reportes
- Comunicados institucionales.
- Notificaciones push.
- Estado de lectura.
- Panel administrativo.
- Métricas, moderación y reportes generales.

La división de estos módulos en cinco personas es una división de trabajo, no una razón para duplicar tablas o crear arquitecturas separadas. Los módulos deben compartir entidades, servicios comunes y convenciones.

---

## 7. Primera etapa: implementación obligatoria de Persona 1 y Persona 2

# PERSONA 1 — Usuarios, seguridad y administración de acceso

### Tablas base

Revisa en la base existente:
- `USUARIO`
- `ROL`
- `PERMISO`
- `USUARIO_ROL`
- `ROL_PERMISO`

No asumas que son las únicas tablas necesarias: verifica el modelo relacional y los scripts. Si existe una estructura adicional para sesiones, auditoría o recuperación de contraseña, respétala y úsala cuando corresponda.

### Autenticación

El inicio de sesión debe solicitar únicamente:
- Correo electrónico.
- Contraseña.

No solicites nombre de usuario como credencial.

Implementa:
- Registro.
- Login.
- Logout.
- Consulta del usuario autenticado (`/auth/me` o equivalente).
- Hash seguro de contraseña.
- Validación de correo y contraseña.
- JWT de acceso.
- Manejo seguro de tokens en la app móvil.
- Protección de endpoints privados.
- Manejo de expiración de sesión.

El registro público no debe permitir asignarse roles administrativos. Los roles privilegiados se asignan mediante un usuario autorizado o un seeder controlado.

### Recuperación de contraseña por correo

Implementa el flujo habitual:
1. El usuario introduce su correo.
2. El backend genera un token aleatorio, de un solo uso y con vencimiento.
3. Se almacena únicamente el hash del token cuando el diseño de persistencia lo permita.
4. Se envía un correo con enlace o código de recuperación.
5. El usuario establece una nueva contraseña.
6. El token queda invalidado después de utilizarse o vencer.

Requisitos:
- No revelar si un correo está registrado.
- Token con expiración y de un solo uso.
- No enviar contraseñas por correo.
- No guardar tokens de recuperación en texto plano.
- Usar Nodemailer con SMTP configurable por variables de entorno.
- Crear plantillas de correo claras.
- No hardcodear credenciales SMTP.

Si el modelo no contempla persistencia de tokens de recuperación, propón una tabla o mecanismo seguro, documenta el cambio y actualiza modelo, scripts y migración.

### Roles y permisos

Implementa:
- CRUD administrativo de usuarios, roles y permisos.
- Asignación y revocación de roles.
- Asignación y revocación de permisos a roles.
- Activación, suspensión o bloqueo según estados de la BD.
- Validación de permisos en backend.
- Decoradores y guards reutilizables de NestJS.
- Restricción de operaciones administrativas.

No te limites a ocultar botones en frontend. La autorización debe comprobarse en backend.

### Endpoints base

```text
/auth/register
/auth/login
/auth/logout
/auth/me
/auth/forgot-password
/auth/reset-password

/usuarios
/usuarios/:id
/usuarios/me
/usuarios/:id/estado
/usuarios/:id/roles

/roles
/roles/:id
/roles/:id/permisos

/permisos
/permisos/:id
```

Adapta métodos HTTP y rutas si hay convenciones existentes. Usa GET, POST, PATCH y DELETE según corresponda.

### Pantallas móviles

- Bienvenida o pantalla inicial.
- Registro.
- Inicio de sesión.
- Recuperación de contraseña.
- Restablecimiento de contraseña.
- Perfil del usuario.
- Edición de perfil.
- Administración de usuarios.
- Administración de roles.
- Administración de permisos, si corresponde al rol administrador.

### Entrega de Persona 1

- Autenticación funcional.
- Recuperación de contraseña por correo.
- Guards JWT, roles y permisos.
- CRUD y asignaciones administrativas.
- Seeders iniciales de roles y permisos.
- Usuario administrador inicial creado de forma segura y documentada.
- Pantallas móviles de autenticación, perfil y administración.
- Pruebas de endpoints críticos.

---

# PERSONA 2 — Cursos, estructura académica, archivos e inscripciones

### Tablas base

Revisa:
- `CURSO`
- `MODULO`
- `LECCION`
- `ARCHIVO_LECCION`
- `USUARIO_CURSO`
- `SKILL`
- `CURSO_SKILL_PREREQUISITO`
- `CURSO_SKILL_GENERA`
- `INSCRIPCION`

**No crees dos mecanismos diferentes de inscripción/acceso.** Determina qué representa `USUARIO_CURSO` y cómo se relaciona con `INSCRIPCION`. Si existe redundancia, documenta una propuesta de unificación antes de modificarla.

### Gestión de cursos

Implementa:
- Listado y búsqueda de cursos.
- Detalle de curso.
- Crear, editar y cambiar estado.
- Publicar, despublicar o archivar según estados de la BD.
- Asignar creador o responsable según el modelo.
- Validar permisos para crear y administrar cursos.
- Respetar restricciones de datos.

### Módulos y lecciones

Implementa:
- CRUD de módulos/unidades.
- CRUD de lecciones.
- Orden de módulos dentro de un curso.
- Orden de lecciones dentro de un módulo.
- Validar que una lección pertenezca al módulo indicado y que el módulo pertenezca al curso correspondiente.
- Manejar estados de publicación/edición según el modelo.
- Consultar estructura completa del curso: módulos, lecciones y archivos.

Si el modelo distingue temas, bloques de contenido o actividades académicas, respeta esa estructura. No agregues tablas paralelas sin comprobar si ya están representadas.

### Archivos PDF por lección — Supabase Storage

Cada lección puede tener varios archivos PDF:

```text
LECCION 1 ───────── N ARCHIVO_LECCION
```

El PDF binario **no debe guardarse como `bytea` en PostgreSQL** para este caso. Usa Supabase Storage para el archivo y PostgreSQL para metadatos y referencia al objeto.

Flujo:
1. El usuario autorizado selecciona un PDF en React Native.
2. La app envía el archivo al backend mediante `multipart/form-data`.
3. NestJS valida usuario, permiso sobre la lección, tipo y tamaño.
4. NestJS carga el archivo en un bucket privado de Supabase Storage.
5. PostgreSQL registra metadatos y ruta/clave del objeto.
6. Para consultar o descargar, el backend verifica el acceso y genera URL firmada de duración limitada o transmite el archivo.

Metadatos que deben persistirse, respetando el modelo:
- Identificador del archivo.
- Identificador de la lección.
- Título y/o descripción si están definidos.
- Nombre original.
- Clave o ruta del objeto.
- Tipo MIME.
- Tamaño en bytes.
- Orden, si corresponde.
- Fecha de subida.
- Estado del archivo.

Seguridad:
- Bucket privado si el contenido requiere inscripción.
- Nunca incluyas la `service_role key` de Supabase en React Native.
- La clave privada se usa solo en backend mediante variables de entorno.
- Valida MIME y contenido real; no confíes solo en extensión.
- Define tamaño máximo configurable.
- Genera nombres de almacenamiento únicos.
- Evita que un estudiante no inscrito descargue PDFs protegidos.
- Al eliminar registros, define cómo eliminar o conservar el objeto para evitar archivos huérfanos.
- No expongas URLs públicas permanentes para archivos protegidos.

Variables orientativas:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=
MAX_PDF_SIZE_MB=
```

`ARCHIVO_LECCION` guarda la clave/ruta del objeto, no la clave secreta ni el contenido binario.

### Skills y prerrequisitos

Implementa las relaciones definidas por el modelo:
- Skills existentes.
- Skills que un curso requiere como prerrequisito.
- Skills que un curso desarrolla o genera.
- Nivel, orden u otros atributos que existan.

No inventes relaciones distintas si `CURSO_SKILL_PREREQUISITO` y `CURSO_SKILL_GENERA` ya representan estas relaciones.

### Inscripciones y acceso

Implementa:
- Solicitud de inscripción.
- Consulta de solicitudes.
- Aprobación y rechazo por usuario autorizado.
- Cancelación según reglas.
- Consulta de estado.
- Validación de acceso a cursos y lecciones.

Reglas:
- Evitar inscripciones duplicadas si el modelo establece una inscripción única.
- Solo usuarios autorizados aprueban/rechazan.
- El backend valida inscripción antes de entregar contenido protegido.
- No basta con ocultar el contenido en frontend.
- Los cursos públicos pueden aparecer en el catálogo, pero el acceso a contenido restringido respeta la inscripción.
- La política de inscripción debe respetar campos y reglas existentes.

### Endpoints base

```text
/cursos
/cursos/:id
/cursos/:id/estructura
/cursos/:id/modulos

/modulos
/modulos/:id
/modulos/:id/lecciones

/lecciones
/lecciones/:id
/lecciones/:id/archivos

/archivos-leccion
/archivos-leccion/:id
/archivos-leccion/:id/url-descarga

/skills
/skills/:id

/inscripciones
/inscripciones/:id
/inscripciones/:id/aprobar
/inscripciones/:id/rechazar
/inscripciones/:id/cancelar
/usuarios/me/inscripciones
/cursos/:id/inscripcion
```

Ajusta rutas y métodos HTTP a una API REST consistente. Aplica paginación y filtros donde corresponda.

### Pantallas móviles

- Catálogo de cursos.
- Búsqueda y filtros.
- Detalle de curso.
- Vista de módulos y lecciones.
- Detalle de lección.
- Lista de PDFs de una lección.
- Visor/descarga/compartir PDF según capacidades compatibles.
- Formularios de creación y edición de cursos.
- Administración de módulos y lecciones.
- Subida y administración de PDFs.
- Solicitar inscripción.
- Mis inscripciones.
- Gestión administrativa de solicitudes.

### Entrega de Persona 2

- CRUD de cursos, módulos y lecciones.
- Gestión de skills y relaciones indicadas.
- Carga y consulta segura de PDFs mediante Supabase Storage.
- Flujo de inscripción.
- Validación de acceso desde backend.
- Pantallas móviles de cursos, contenido e inscripciones.
- Pruebas de permisos y acceso.

---

## 8. Diseño y experiencia de usuario móvil

El producto es exclusivamente para dispositivos móviles. Diseña una interfaz moderna, limpia y profesional, adecuada para una plataforma universitaria actual.

Criterios:
- Diseño mobile-first y nativo.
- Jerarquía visual clara y navegación sencilla.
- Paleta coherente y accesible.
- Tipografía legible y espaciado uniforme.
- Tarjetas para cursos y contenido.
- Iconografía consistente.
- Estados vacíos bien diseñados.
- Indicadores de carga y progreso.
- Mensajes de éxito y error comprensibles.
- Formularios con validación y mensajes junto a los campos.
- Modales o bottom sheets para confirmaciones y acciones secundarias.
- Confirmación antes de acciones destructivas.
- Soporte para distintos tamaños de pantalla.
- Respeto por áreas seguras, teclado y navegación Android.

Usa `@expo/vector-icons` o una librería popular compatible con React Native/Expo. Verifica compatibilidad y evita instalar varias librerías de iconos innecesariamente.

Crea un sistema de diseño reutilizable en `frontend/src/theme/`: colores, tipografía, espaciados, bordes, radios, elevaciones y componentes comunes.

No diseñes como un sitio web adaptado. Debe sentirse como una aplicación móvil real.

---

## 9. Ejecución en Android físico conectado por cable USB

Mi objetivo es ejecutar y probar la aplicación en un **teléfono Android físico conectado al computador mediante cable USB**, sin depender de un emulador porque el equipo tiene recursos limitados.

Configura el proyecto para ejecutar la aplicación directamente en el dispositivo.

Requisitos:
- React Native con Expo y TypeScript.
- Configuración Android compatible con Expo.
- Android SDK y Platform Tools/ADB.
- Depuración USB habilitada en el teléfono.
- El dispositivo debe aparecer al ejecutar `adb devices`.
- Configura Expo Development Build si es necesario para ejecutar mediante `npx expo run:android --device`.
- Documenta instalación de dependencias y comandos exactos.
- No asumas que el emulador está instalado ni lo hagas obligatorio.

### Conexión del teléfono con backend local

`localhost` dentro del teléfono no representa automáticamente al computador. Configura y documenta ADB reverse para los puertos reales utilizados, por ejemplo:

```bash
adb reverse tcp:3000 tcp:3000
adb reverse tcp:8081 tcp:8081
```

Ajusta los puertos a NestJS y Metro/Expo.

Configura la URL de la API mediante variable de entorno. Para el flujo USB con ADB reverse, utiliza una dirección compatible con el dispositivo, por ejemplo `http://127.0.0.1:3000`, y comprueba que funcione.

Documenta:
1. Habilitar opciones de desarrollador y depuración USB.
2. Comprobar conexión con `adb devices`.
3. Iniciar PostgreSQL.
4. Iniciar NestJS.
5. Ejecutar `adb reverse`.
6. Compilar, instalar y abrir la aplicación.
7. Ver logs y depurar errores.

No afirmes que la ejecución USB está lista sin probar la conexión y documentar requisitos pendientes.

---

## 10. Docker y PostgreSQL

Crea `docker-compose.yml` en la raíz.

Requisitos:
- Versión estable y fija de PostgreSQL, no `latest`.
- Usuario, contraseña, base y puerto desde `.env`.
- Volumen nombrado para persistencia.
- Healthcheck.
- No publicar credenciales.
- No borrar el volumen durante tareas normales.
- Documentar cómo iniciar, detener y consultar el contenedor.

El backend se conecta mediante `DATABASE_URL` o variables equivalentes.

Variables orientativas:

```env
POSTGRES_USER=
POSTGRES_PASSWORD=
POSTGRES_DB=
POSTGRES_PORT=5432
DATABASE_URL=
```

No ejecutes `docker compose down -v` como procedimiento rutinario: elimina el volumen y puede borrar datos persistidos.

---

## 11. Seguridad y configuración

Crea `.env.example` para backend y frontend, con nombres claros y sin secretos reales.

Backend, variables orientativas:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=

JWT_SECRET=
JWT_EXPIRES_IN=

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=

SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=
MAX_PDF_SIZE_MB=
FRONTEND_RESET_PASSWORD_URL=
```

Frontend:

```env
EXPO_PUBLIC_API_URL=
```

No coloques secretos en variables `EXPO_PUBLIC_*`, porque quedan disponibles en el bundle de la aplicación.

Requisitos:
- Hash de contraseñas con algoritmo adecuado.
- Validación de entradas.
- DTOs.
- Manejo centralizado de errores.
- CORS configurado explícitamente.
- Rate limiting para login y recuperación.
- Respuestas que no filtren información sensible.
- JWT con expiración.
- Guards de autenticación y autorización.
- Control de acceso a PDFs.
- No registrar contraseñas, tokens privados ni claves de API en logs.
- No subir `.env` al repositorio.
- Evitar asignación masiva de propiedades desde el body.

---

## 12. Calidad del código y convenciones

- TypeScript con tipado estricto.
- Nombres y convenciones consistentes.
- Evita componentes y servicios gigantes.
- No dupliques lógica de negocio.
- Separa responsabilidades.
- DTOs para entrada y respuestas controladas.
- No devuelvas hashes de contraseñas ni tokens de recuperación.
- No expongas entidades TypeORM completas si contienen datos privados.
- Usa transacciones cuando una operación modifique varias tablas relacionadas.
- Añade índices cuando las consultas y restricciones lo justifiquen.
- Maneja errores de claves foráneas y duplicados con respuestas HTTP adecuadas.
- Documenta endpoints con Swagger.
- Añade pruebas unitarias para servicios críticos y pruebas de integración para autenticación, permisos, cursos e inscripciones.

---

## 13. Plan de trabajo obligatorio

Trabaja por fases pequeñas. No construyas toda la aplicación de una sola vez.

### Fase 0 — Auditoría y planificación

1. Inspeccionar carpeta y archivos existentes.
2. Leer el modelo relacional Markdown.
3. Leer `scripts.sql` e `inserts.sql`.
4. Identificar tablas de Persona 1 y Persona 2.
5. Detectar discrepancias y dependencias.
6. Proponer estructura final de carpetas.
7. Presentar diagnóstico y plan concreto de cambios de BD.

**No empieces creando entidades TypeORM antes de comprender el esquema existente.**

### Fase 1 — Preparación del entorno

1. Crear `backend/` con NestJS.
2. Crear `frontend/` con React Native + Expo + TypeScript.
3. Crear Docker Compose para PostgreSQL.
4. Configurar variables de entorno.
5. Conectar NestJS a PostgreSQL mediante TypeORM.
6. Configurar migraciones.
7. Configurar Swagger.
8. Crear endpoint de salud (`/health`).
9. Probar conexión real entre backend y BD.
10. Preparar ejecución en Android físico por USB.

### Fase 2 — Persona 1: usuarios y seguridad

1. Crear entidades TypeORM basadas en la BD.
2. Crear migraciones necesarias.
3. Implementar seeders iniciales.
4. Implementar registro y login.
5. Implementar JWT y endpoint de usuario autenticado.
6. Implementar recuperación y restablecimiento por correo.
7. Implementar roles, permisos, guards y decoradores.
8. Implementar administración de usuarios, roles y permisos.
9. Crear pantallas móviles.
10. Probar flujos completos.

### Fase 3 — Persona 2: cursos y contenido académico

1. Crear entidades TypeORM basadas en la BD.
2. Implementar cursos.
3. Implementar módulos y lecciones.
4. Implementar skills y relaciones.
5. Integrar Supabase Storage desde NestJS.
6. Implementar subida y consulta de PDFs.
7. Implementar inscripciones y estados.
8. Implementar autorización de acceso al contenido.
9. Crear pantallas móviles.
10. Probar flujos completos y restricciones de acceso.

### Fase 4 — Integración y estabilización

1. Comprobar autenticación y permisos en todos los endpoints.
2. Verificar consulta de cursos y contenido.
3. Verificar subida, persistencia y descarga de PDFs.
4. Verificar que un usuario sin inscripción autorizada no acceda a contenido restringido.
5. Probar en teléfono físico por USB.
6. Corregir errores.
7. Actualizar documentación y scripts.

---

## 14. Criterios de aceptación

### Persona 1
- [ ] Un usuario puede registrarse con los datos requeridos por el modelo.
- [ ] Puede iniciar sesión usando exclusivamente correo y contraseña.
- [ ] La contraseña se almacena con hash.
- [ ] Puede cerrar sesión y consultar su perfil.
- [ ] Puede solicitar recuperación por correo.
- [ ] Puede restablecerla con token válido y de un solo uso.
- [ ] Un usuario sin permisos no puede ejecutar acciones administrativas.
- [ ] Un administrador puede gestionar usuarios, roles y permisos.
- [ ] Los seeders iniciales no duplican registros.

### Persona 2
- [ ] Se pueden listar y consultar cursos.
- [ ] Usuarios autorizados pueden crear y administrar cursos.
- [ ] Se pueden crear y ordenar módulos y lecciones.
- [ ] Se pueden consultar skills y relaciones.
- [ ] Una lección puede tener varios PDF.
- [ ] Los archivos se almacenan en Supabase Storage y sus metadatos en PostgreSQL.
- [ ] Los archivos protegidos no son accesibles públicamente.
- [ ] Se puede solicitar, aprobar, rechazar o cancelar una inscripción según las reglas.
- [ ] El backend valida inscripción antes de permitir acceso al contenido restringido.

### Integración móvil
- [ ] La aplicación se instala y abre en un Android físico conectado por USB.
- [ ] El frontend consume la API REST.
- [ ] Navegación y pantallas funcionan.
- [ ] Formularios validan datos y muestran errores comprensibles.
- [ ] Se contemplan estados de carga, vacío y error.

### Base de datos
- [ ] Esquema alineado con el modelo relacional.
- [ ] `scripts.sql`, `inserts.sql` y migraciones sincronizados.
- [ ] Migraciones ejecutables desde una base limpia.
- [ ] Datos sobreviven al reinicio de contenedores.
- [ ] No se pierde ni reemplaza información existente sin autorización.

---

## 15. Documentación que debes entregar

Mantén actualizado `README.md` en la raíz con:
- Descripción del proyecto.
- Arquitectura y tecnologías.
- Requisitos previos.
- Estructura de carpetas.
- Configuración de variables de entorno.
- Cómo levantar PostgreSQL.
- Cómo ejecutar migraciones y seeders.
- Cómo iniciar backend y frontend.
- Cómo conectar Android por USB.
- Cómo configurar Supabase Storage.
- Cómo configurar SMTP para recuperación.
- Endpoints principales y Swagger.
- Usuarios/roles iniciales de prueba, sin publicar contraseñas reales en el repositorio.
- Problemas conocidos y soluciones.

Mantén también un registro breve de decisiones técnicas y cambios de base de datos.

---

## 16. Instrucción final para Antigravity

**Comienza únicamente con la Fase 0.** Inspecciona `database/`, el modelo relacional Markdown, `scripts.sql` e `inserts.sql`. Devuelve un diagnóstico del esquema y un plan concreto para implementar Persona 1 y Persona 2.

Después de la auditoría, continúa con la preparación del entorno y la implementación de esos dos módulos. No implementes todavía evaluaciones, diagnósticos, IA, roadmaps, progreso, gamificación, recursos comunitarios, publicaciones, grupos, comunicados, notificaciones ni reportes.

La base de datos existente es el punto de partida y debe guiar las entidades, relaciones, migraciones, endpoints y pantallas. No sacrifiques la coherencia del modelo por avanzar más rápido. Prioriza una implementación funcional, segura, mantenible y comprobable en un teléfono Android físico conectado por USB.
