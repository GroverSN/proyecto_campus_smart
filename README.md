# Campus Smart

Aplicación móvil académica universitaria desarrollada con **React Native + Expo + TypeScript** en el frontend, **NestJS + TypeORM** en el backend y **PostgreSQL** en Docker.

> **Alcance de la Etapa 1:** Implementación completa de los módulos de **Persona 1** (usuarios, autenticación por correo/contraseña, recuperación por correo, cierre de sesión, roles y permisos) y **Persona 2** (cursos, módulos, lecciones, archivos PDF en Supabase Storage, skills, prerrequisitos e inscripciones con control de acceso). Los módulos futuros (evaluaciones, IA, roadmaps, progreso, gamificación, apuntes comunitarios, publicaciones, grupos y comunicados) quedan reservados en el esquema de base de datos sin adelantar implementación.

---

## 1. Arquitectura y tecnologías

```text
React Native + Expo + TypeScript  (frontend/)
              │
          API REST (HTTP / JSON + JWT)
              │
      NestJS + TypeScript         (backend/)
       /       │        \
  TypeORM   Supabase    SMTP
     │       Storage   (Nodemailer)
 PostgreSQL    PDFs
   Docker
```

- **Frontend móvil (`frontend/`):** React Native, Expo, TypeScript, React Navigation, Axios, React Hook Form, Zod, `expo-secure-store`, `@expo/vector-icons`, `expo-document-picker`, `expo-file-system`, `expo-sharing`.
- **Backend (`backend/`):** Node.js, NestJS, TypeScript, TypeORM, PostgreSQL (`pg`), Passport/JWT, `bcryptjs`, `class-validator`, `@nestjs/swagger`, `@nestjs/throttler`, Nodemailer, `@supabase/supabase-js`, Jest + Supertest.
- **Base de datos (`database/`):** PostgreSQL 16 en Docker Compose, scripts SQL (`scripts.sql`), seeders (`inserts.sql`), modelo DBML (`scripts.dbml`), modelo relacional (`Modelo-Relacional.md`) y auditoría (`AUDITORIA_BD.md`).

---

## 2. Requisitos previos

1. **Node.js LTS** (probado con Node 22/24 y npm 10/11).
2. **Docker Desktop** (incluye `docker` y `docker compose` / `docker-compose`).
3. **Android SDK Platform Tools (`adb`)** para probar en un celular Android físico mediante cable USB (no requiere emulador).
   - En Windows suele instalarse junto con Android Studio en: `%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe`.
4. Cuenta en **Supabase** (para almacenamiento privado de PDFs en Storage) y credenciales **SMTP** (opcional en local; si no se configura, el envío de correo funciona en modo simulado sin fallar).
5. Opcional: **DBeaver** para explorar PostgreSQL visualmente.

---

## 3. Estructura de carpetas

```text
Proy-DDMMS/
├── database/
│   ├── AUDITORIA_BD.md
│   ├── Modelo-Relacional.md
│   ├── inserts.sql
│   ├── scripts.dbml
│   └── scripts.sql
├── backend/
│   ├── src/
│   │   ├── common/          # Decoradores, guards, filtros y utilidades
│   │   ├── config/          # Configuracion tipada por variables de entorno
│   │   ├── database/        # DataSource, migraciones y seeders TypeORM
│   │   ├── modules/         # auth, usuarios, roles, permisos, cursos, modulos, lecciones, archivos-leccion, skills, inscripciones
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Botones, inputs, tarjetas, modales, estados
│   │   ├── context/         # AuthContext con expo-secure-store
│   │   ├── navigation/      # Stacks y Bottom Tabs
│   │   ├── screens/         # Pantallas de Persona 1 y Persona 2
│   │   ├── services/        # Cliente Axios e integracion REST
│   │   ├── theme/           # Paleta, tipografia, espaciados y sombras
│   │   ├── types/
│   │   └── utils/
│   ├── app.json
│   ├── .env.example
│   └── package.json
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## 4. Configuración de variables de entorno

### 4.1 Variables para Docker Compose (raíz)

Copia `.env.example` a `.env` en la raíz del proyecto:

```powershell
Copy-Item .env.example .env
```

Edita `.env` con tus valores locales (ejemplo):

```env
POSTGRES_USER=campus_smart_user
POSTGRES_PASSWORD=elige_una_clave_segura_local
POSTGRES_DB=campus_smart
POSTGRES_PORT=5432
```

### 4.2 Variables del Backend (`backend/.env`)

```powershell
Copy-Item backend\.env.example backend\.env
```

Configura especialmente:
- `DATABASE_URL`: debe usar el mismo usuario, contraseña, base de datos y puerto del `.env` raíz:
  `postgresql://campus_smart_user:elige_una_clave_segura_local@localhost:5432/campus_smart`
- `JWT_SECRET`: cadena aleatoria larga.
- `SEED_ADMIN_PASSWORD`, `SEED_DOCENTE_PASSWORD`, `SEED_ESTUDIANTE_PASSWORD`: contraseñas locales para inicializar los usuarios de prueba al ejecutar `npm run seed`.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`: credenciales de Supabase Storage (solo backend).
- `SMTP_*`: configuración del servidor de correo para recuperación de contraseña.

### 4.3 Variables del Frontend (`frontend/.env`)

```powershell
Copy-Item frontend\.env.example frontend\.env
```

Para pruebas por cable USB con `adb reverse` (o localhost en el mismo equipo):

```env
EXPO_PUBLIC_API_URL=http://127.0.0.1:3000
```

> **Seguridad:** Nunca agregues claves secretas (`JWT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SMTP_PASSWORD`, etc.) en `frontend/.env` ni con el prefijo `EXPO_PUBLIC_*`.

---

## 5. Levantar PostgreSQL con Docker (BD y datos iniciales precargados)

El archivo `docker-compose.yml` utiliza `postgres:16-alpine`, volumen nombrado `campus_smart_pgdata`, healthcheck automático y monta automáticamente:
- `./database/scripts.sql` -> `/docker-entrypoint-initdb.d/01-scripts.sql`
- `./database/inserts.sql` -> `/docker-entrypoint-initdb.d/02-inserts.sql`

### Comandos principales de Docker

1. **Iniciar el contenedor y cargar toda la BD + inserts automáticamente (primera vez):**
   ```powershell
   docker compose up -d
   ```
   *(Si tu sistema usa el binario antiguo, puedes usar `docker-compose up -d`.)*

2. **Verificar que el contenedor esté `healthy` y ver logs de inicialización:**
   ```powershell
   docker compose ps
   docker compose logs -f postgres
   ```

3. **Verificar tablas y registros cargados desde la terminal:**
   ```powershell
   docker exec -it campus-smart-postgres psql -U campus_smart_user -d campus_smart -c "\dt"
   docker exec -it campus-smart-postgres psql -U campus_smart_user -d campus_smart -c "SELECT id_usuario, correo, estado FROM usuario;"
   ```

4. **Detener PostgreSQL conservando tus datos:**
   ```powershell
   docker compose down
   ```

> **Advertencia:** No ejecutes `docker compose down -v` en tareas rutinarias, ya que `-v` elimina el volumen `campus_smart_pgdata` y borrará todos los datos persistidos. Solo úsalo si deseas reiniciar la base desde cero intencionalmente.

---

## 6. Migraciones y seeders en el Backend

Una vez PostgreSQL esté levantado y `healthy`:

```powershell
cd backend
npm install
```

1. **Ejecutar migraciones TypeORM (sincronización segura e idempotente):**
   ```powershell
   npm run migration:run
   ```

2. **Ejecutar seeder inicial (asigna hashes bcrypt reales según `SEED_*_PASSWORD` de `backend/.env` sin duplicar registros):**
   ```powershell
   npm run seed
   ```

---

## 7. Iniciar Backend y Frontend

### 7.1 Iniciar el Backend (NestJS)

```powershell
cd backend
npm run start:dev
```

- API disponible en: `http://127.0.0.1:3000`
- Healthcheck: `http://127.0.0.1:3000/health`
- Documentación Swagger: `http://127.0.0.1:3000/docs`

### 7.2 Iniciar el Frontend (Expo)

En otra terminal:

```powershell
cd frontend
npm install
npx expo start
```

---

## 8. Probar en celular Android físico por cable USB (sin emulador)

Dentro del teléfono Android, `localhost` / `127.0.0.1` apunta al propio teléfono, no a tu computadora. Para que el teléfono acceda al backend NestJS y a Metro por cable USB se usa **`adb reverse`**.

### Paso a paso en Windows

1. **Habilitar Depuración USB en el teléfono:**
   - Ve a *Ajustes -> Acerca del teléfono* y pulsa 7 veces en **Número de compilación** para activar las *Opciones de desarrollador*.
   - Entra a *Opciones de desarrollador* y activa **Depuración por USB**.
   - Conecta el teléfono a la PC con cable USB y acepta el diálogo *"¿Permitir depuración por USB?"* en la pantalla del celular.

2. **Verificar conexión con `adb devices`:**
   Si `adb` está en tu `PATH`:
   ```powershell
   adb devices
   ```
   Si Windows dice que no reconoce `adb`, ejecútalo con la ruta completa o agrégalo al `PATH`:
   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" devices
   ```
   Debe mostrar tu dispositivo con estado `device` (no `unauthorized`).

3. **Asegurar PostgreSQL y Backend activos:**
   - En la raíz: `docker compose up -d`
   - En `backend/`: `npm run start:dev` (verifica `http://127.0.0.1:3000/health`)

4. **Redirigir puertos por cable USB con `adb reverse`:**
   ```powershell
   adb reverse tcp:3000 tcp:3000
   adb reverse tcp:8081 tcp:8081
   ```
   *(Con ruta explícita si no está en PATH: `& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" reverse tcp:3000 tcp:3000` y `tcp:8081 tcp:8081`.)*

   Comprueba que `frontend/.env` tenga:
   ```env
   EXPO_PUBLIC_API_URL=http://127.0.0.1:3000
   ```

5. **Compilar, instalar y abrir la app en el teléfono:**
   - **Opción A — Expo Development Build nativo por USB (recomendado para usar módulos nativos completos):**
     ```powershell
     cd frontend
     npx expo run:android --device
     ```
   - **Opción B — Usando Expo Go instalado en el teléfono (rápido sin compilar Android Studio):**
     ```powershell
     cd frontend
     npx expo start --localhost
     ```
     Luego abre Expo Go en el teléfono o presiona `a` en la terminal de Expo para lanzar sobre el dispositivo conectado por USB.

6. **Ver logs y depurar errores en tiempo real:**
   ```powershell
   adb logcat *:E
   ```
   O filtrar logs de React Native:
   ```powershell
   adb logcat ReactNative:V ReactNativeJS:V *:S
   ```

### Alternativa por Wi-Fi local (misma red)

Si en algún momento desconectas el cable USB:
1. Averigua la IP local de tu PC (`ipconfig`, por ejemplo `192.168.1.50`).
2. Cambia `frontend/.env` a `EXPO_PUBLIC_API_URL=http://192.168.1.50:3000`.
3. Permite el puerto `3000` en el Firewall de Windows y reinicia `npx expo start -c`.

---

## 9. Configurar Supabase Storage (PDFs)

1. Crea un proyecto en [Supabase](https://supabase.com/).
2. Ve a **Storage -> New bucket**.
3. Crea un bucket **privado** (NO público) llamado `lecciones-pdfs` (desmarca *Public bucket*).
4. En **Project Settings -> API**, copia:
   - `Project URL` -> `SUPABASE_URL` en `backend/.env`
   - `service_role` key -> `SUPABASE_SERVICE_ROLE_KEY` en `backend/.env`
5. El backend valida que el archivo sea realmente un PDF (MIME `application/pdf` y cabecera binaria `%PDF-`), verifica permisos de docente/administrador al subir y valida inscripción aprobada antes de emitir URLs firmadas temporales (`SIGNED_URL_EXPIRES_SECONDS`).

---

## 10. Configurar SMTP (recuperación de contraseña)

En `backend/.env`:
- Para pruebas reales puedes usar un servidor SMTP (Gmail con contraseña de aplicación, Mailtrap, Brevo o Resend SMTP):
  ```env
  SMTP_HOST=smtp.mailtrap.io
  SMTP_PORT=587
  SMTP_SECURE=false
  SMTP_USER=tu_usuario_smtp
  SMTP_PASSWORD=tu_clave_smtp
  SMTP_FROM="Campus Smart <no-reply@campussmart.edu>"
  ```
- Si se dejan los valores de ejemplo, el backend usa un transporte simulado (`jsonTransport`) para no fallar en desarrollo local.

---

## 11. Endpoints principales y Swagger

Documentación interactiva completa en **`http://127.0.0.1:3000/docs`**.

### Persona 1 — Autenticación, usuarios, roles y permisos
- `GET /health` — Estado de API y PostgreSQL
- `POST /auth/register` — Registro público (asigna rol `Estudiante-Docente`)
- `POST /auth/login` — Inicio de sesión exclusivamente con `correo` y `password`
- `POST /auth/logout` — Cierre de sesión (revoca `jti` del JWT en BD)
- `GET /auth/me` — Usuario autenticado, roles y permisos
- `POST /auth/forgot-password` — Solicitud de recuperación por correo
- `POST /auth/reset-password` — Restablecimiento con token de un solo uso
- `GET /usuarios/me`, `PATCH /usuarios/me` — Perfil propio
- `GET /usuarios`, `POST /usuarios`, `GET /usuarios/:id`, `PATCH /usuarios/:id`, `PATCH /usuarios/:id/estado`, `PUT /usuarios/:id/roles`
- `GET /roles`, `POST /roles`, `GET /roles/:id`, `PATCH /roles/:id`, `DELETE /roles/:id`, `PUT /roles/:id/permisos`
- `GET /permisos`, `POST /permisos`, `GET /permisos/:id`, `PATCH /permisos/:id`, `DELETE /permisos/:id`

### Persona 2 — Cursos, estructura académica, PDFs, skills e inscripciones
- `GET /cursos`, `POST /cursos`, `GET /cursos/:id`, `PATCH /cursos/:id`, `PATCH /cursos/:id/estado`, `GET /cursos/:id/estructura`
- `POST /cursos/:id/colaboradores`, `DELETE /cursos/:id/colaboradores/:idUsuario`
- `PUT /cursos/:id/skills-prerequisito`, `POST /cursos/:id/skills-genera`, `DELETE /cursos/:id/skills-genera/:idSkill/:idLeccion`
- `GET /cursos/:id/modulos`, `POST /cursos/:id/modulos`, `PUT /cursos/:id/modulos/reordenar`, `POST /modulos`, `GET /modulos/:id`, `PATCH /modulos/:id`, `DELETE /modulos/:id`
- `GET /modulos/:id/lecciones`, `POST /modulos/:id/lecciones`, `PUT /modulos/:id/lecciones/reordenar`, `POST /lecciones`, `GET /lecciones/:id`, `PATCH /lecciones/:id`, `DELETE /lecciones/:id`
- `GET /lecciones/:id/archivos`, `POST /lecciones/:id/archivos` (`multipart/form-data`), `GET /archivos-leccion/:id`, `GET /archivos-leccion/:id/url-descarga`, `PATCH /archivos-leccion/:id`, `DELETE /archivos-leccion/:id`
- `GET /skills`, `POST /skills`, `GET /skills/:id`, `PATCH /skills/:id`, `DELETE /skills/:id`
- `POST /cursos/:id/inscripcion`, `POST /inscripciones`, `GET /usuarios/me/inscripciones`, `GET /inscripciones`, `GET /inscripciones/:id`, `PATCH /inscripciones/:id/aprobar`, `PATCH /inscripciones/:id/rechazar`, `PATCH /inscripciones/:id/cancelar`

---

## 12. Usuarios y roles iniciales de prueba

El seeder (`database/inserts.sql` y `npm run seed`) crea 3 cuentas base con sus roles y permisos:
- **Administrador (`Admin_Kardex`):** `admin@campussmart.edu`
- **Docente / Encargado (`Encargado_Contenido`):** `docente@campussmart.edu`
- **Estudiante (`Estudiante-Docente`):** `estudiante@campussmart.edu`

Por seguridad, **no se publican contraseñas reales en el repositorio**. Define las contraseñas locales en `backend/.env` mediante `SEED_ADMIN_PASSWORD`, `SEED_DOCENTE_PASSWORD` y `SEED_ESTUDIANTE_PASSWORD` y ejecuta `npm run seed`.

---

## 13. Decisiones técnicas y cambios de base de datos

El análisis completo de la Fase 0 se encuentra en [`database/AUDITORIA_BD.md`](database/AUDITORIA_BD.md). Resumen:
- `usuario_curso` (`creador`/`colaborador`) e `inscripcion` (solicitud/aprobación de acceso de estudiantes) se mantienen separados porque modelan responsabilidades distintas sin redundancia.
- Se corrigió el `INSERT INTO archivo_leccion` en `database/inserts.sql` agregando la columna obligatoria `tamano`.
- Se añadieron las tablas `password_reset_token` (hash SHA-256) y `token_revocado` (para `logout`), además de `nombre_original` y `estado` en `archivo_leccion`, sincronizando `scripts.sql`, `scripts.dbml`, `Modelo-Relacional.md` y la migración TypeORM.

---

## 14. Pruebas automatizadas

En `backend/`:

```powershell
# Pruebas unitarias
npm test

# Pruebas de integracion HTTP (autorizacion, guards y validacion)
npm run test:e2e

# Verificacion de tipos TypeScript
npm run typecheck
```

---

## 15. Problemas conocidos y soluciones

- **`adb` no se reconoce en PowerShell:** Usa `& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"` o agrega esa carpeta a la variable de entorno `Path` de Windows.
- **La app móvil muestra "No se pudo conectar con el servidor":** Verifica que el backend esté corriendo en el puerto `3000`, que hayas ejecutado `adb reverse tcp:3000 tcp:3000` después de conectar el cable USB, y que `frontend/.env` tenga `EXPO_PUBLIC_API_URL=http://127.0.0.1:3000`.
- **Puerto `5432` ocupado por PostgreSQL local de Windows:** Cambia `POSTGRES_PORT=5433` en `.env` y actualiza el puerto en `DATABASE_URL` dentro de `backend/.env`.
- **El seeder `inserts.sql` ya corrió en Docker y lo actualizaste después:** Docker solo ejecuta `/docker-entrypoint-initdb.d/` cuando el volumen está vacío; para aplicar cambios incrementales sin perder datos usa `npm run migration:run` y `npm run seed`.
