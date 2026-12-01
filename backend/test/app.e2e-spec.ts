import { INestApplication, ValidationPipe } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { JwtAuthGuard } from '../src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../src/common/guards/permissions.guard';
import { RolesGuard } from '../src/common/guards/roles.guard';
import { AuthenticatedUser } from '../src/common/decorators/current-user.decorator';
import { CursosController } from '../src/modules/cursos/cursos.controller';
import { CursosService } from '../src/modules/cursos/cursos.service';
import { UsuariosController } from '../src/modules/usuarios/usuarios.controller';
import { UsuariosService } from '../src/modules/usuarios/usuarios.service';

describe('Autorizacion y validacion HTTP (e2e)', () => {
  let app: INestApplication;
  let currentUser: AuthenticatedUser | null = null;

  const mockUsuariosService = {
    findOne: jest.fn().mockResolvedValue({ idUsuario: 3, correo: 'est@umsa.bo' }),
    findAll: jest.fn().mockResolvedValue({ items: [], total: 0, page: 1, limit: 20 }),
  };

  const mockCursosService = {
    findAll: jest.fn().mockResolvedValue({ items: [], total: 0, page: 1, limit: 20 }),
    create: jest.fn().mockResolvedValue({ idCurso: 1, titulo: 'Nuevo' }),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UsuariosController, CursosController],
      providers: [
        { provide: UsuariosService, useValue: mockUsuariosService },
        { provide: CursosService, useValue: mockCursosService },
        {
          provide: APP_GUARD,
          useValue: {
            canActivate: (ctx: any) => {
              const req = ctx.switchToHttp().getRequest();
              req.user = currentUser;
              return Boolean(currentUser);
            },
          },
        },
        { provide: APP_GUARD, useClass: RolesGuard },
        { provide: APP_GUARD, useClass: PermissionsGuard },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('bloquea listado administrativo /usuarios a estudiante sin permiso USUARIO_GESTIONAR (403)', async () => {
    currentUser = {
      idUsuario: 3,
      correo: 'est@campussmart.edu',
      usuario: 'est',
      nombres: 'Mateo',
      apellidoPaterno: 'Choque',
      apellidoMaterno: null,
      estado: 'activo',
      roles: ['Estudiante-Docente'],
      permisos: [],
      jti: 'jti-3',
    };

    await request(app.getHttpServer()).get('/usuarios').expect(403);
  });

  it('permite /usuarios a administrador con permiso USUARIO_GESTIONAR (200)', async () => {
    currentUser = {
      idUsuario: 1,
      correo: 'admin@campussmart.edu',
      usuario: 'admin',
      nombres: 'Carlos',
      apellidoPaterno: 'Mamani',
      apellidoMaterno: null,
      estado: 'activo',
      roles: ['Admin_Kardex'],
      permisos: ['USUARIO_GESTIONAR'],
      jti: 'jti-1',
    };

    await request(app.getHttpServer()).get('/usuarios').expect(200);
  });

  it('rechaza asignacion masiva de campos no permitidos en POST /cursos (400)', async () => {
    currentUser = {
      idUsuario: 2,
      correo: 'docente@campussmart.edu',
      usuario: 'doc',
      nombres: 'Valeria',
      apellidoPaterno: 'Apaza',
      apellidoMaterno: null,
      estado: 'activo',
      roles: ['Encargado_Contenido'],
      permisos: ['CURSOS_GESTION'],
      jti: 'jti-2',
    };

    await request(app.getHttpServer())
      .post('/cursos')
      .send({ titulo: 'Curso valido', campoMalicioso: true })
      .expect(400);
  });
});
